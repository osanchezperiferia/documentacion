---
title: Introducción
summary: Qué expone Notificaciones EKS por HTTP, cómo responde y qué acceso pide.
---
# Introducción

Notificaciones EKS no tiene una API de negocio: los avisos se piden con un mensaje en una cola, como explica [Procesos asíncronos](../procesos/index.md). Por HTTP solo se le puede preguntar si está arriba. Esta página explica esa única dirección.

## Endpoints

| Método | Ruta | Qué hace | Evidencia |
|---|---|---|---|
| `GET` | `/health` | Dice si el servicio está arriba | [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59) |

El código no tiene controladores. `GET /health` lo publica Micronaut, porque el proyecto incluye `micronaut-management`, que lo activa por defecto. No recibe parámetros ni body, y no necesita cabeceras.

No hay ningún endpoint para enviar un aviso ni para consultar su resultado.

## Cómo responde la API

- **Éxito:** HTTP 200 con el estado en `status`.
- **Servicio con problemas:** HTTP 503, también con el estado en `status`.

| Caso | HTTP | Cuerpo |
|---|---|---|
| Las comprobaciones de Micronaut salen bien | 200 | `{"status":"UP"}` |
| Una comprobación da `DOWN`, como la del espacio libre en disco | 503 | `{"status":"DOWN"}` |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión) |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión) |
| Faltan `cipher.aes.secret-key` o `cipher.aes.transformation` | — | No llega respuesta: el filtro no se puede crear y la petición queda esperando |

El 503 sale de `HealthEndpoint` y la comprobación del disco, de `DiskSpaceIndicator`, los dos en micronaut-management 3.6.0.

**Salida · lo que responde**

```json
{
  "status": "UP"
}
```

> **Importante.** Un `UP` no quiere decir que los avisos se estén enviando. El servicio responde `UP` aunque la cola esté apagada. El resultado de cada aviso solo se ve en el log. [NotificationListener.java · 53-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L53-L54)

## Autenticación y autorización

`GET /health` no pide credenciales. El proyecto no incluye un módulo de seguridad ni filtros propios. [build.gradle · 41-84](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L41-L84)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), también a `/health`, aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES. Si no puede, responde HTTP 500 con `Internal Server Error`.
2. Si el texto tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `Internal Server Error`. Si no contiene JSON, responde HTTP 500 con `Cannot load the token information`.
3. Copia algunos de sus datos en la petición y la deja seguir. Ningún código del servicio los usa.

Las dos respuestas llevan `Content-Type: application/json`, y el error va al log.

El filtro se crea con la primera petición y exige `cipher.aes.secret-key` y `cipher.aes.transformation`. Comprobado en `SessionFilter.class`, `JwtUtil.class` y `AESDecryptionService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`. [build.gradle · 48-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L48-L50)

## Trazabilidad

El servicio no le da un identificador de traza a cada petición ni a cada mensaje. Las líneas del log llevan fecha, nivel, clase, línea y mensaje. Para seguir un aviso hay que buscar sus propios datos, como `numberDocument`. [logback.xml · 8](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/logback.xml#L8)

Las anotaciones `@TraceLogging` y `@OutboundTrace` están en el código, pero no escriben nada. Ver [Inconsistencias](../configuracion/inconsistencias.md). [NotificationDataHandler.java · 39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L39), [NotificationConsumerHttp.java · 51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L51)

Al gateway le llega `X-RqUID`, que es la fecha y la hora del envío, sin fracciones de segundo. No es único: dos avisos enviados en el mismo segundo llevan el mismo valor. [RequestHeadersFactory.java · 23-32](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L23-L32)
