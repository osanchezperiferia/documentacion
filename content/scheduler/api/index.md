---
title: Introducción
summary: Qué expone Scheduler por HTTP, cómo responde y qué acceso pide.
---
# Introducción

Scheduler no tiene una API de negocio: su trabajo lo hacen tareas que corren solas, descritas en [Procesos asíncronos](../procesos/index.md). Por HTTP solo se le puede preguntar si está arriba. Esta página explica esa única dirección.

## Endpoints

| Método | Ruta | Qué hace | Evidencia |
|---|---|---|---|
| `GET` | `/health` | Dice si el servicio está arriba | [build.gradle · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L41) |

El código no tiene controladores. `GET /health` lo publica Micronaut, porque el proyecto incluye `micronaut-management`, que lo activa por defecto. No recibe cabeceras, parámetros ni body.

No hay ningún endpoint para lanzar una tarea a mano ni para consultar su resultado. [DisableAccountScheduled.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26-L31), [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32), [ExpirePassScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/ExpirePassScheduled.java#L27-L32)

## Cómo responde la API

- **Éxito:** HTTP 200 con el estado en `status`. Se comprobó arrancando el servicio en local.
- **Servicio con problemas:** HTTP 503, también con el estado en `status`.

| Caso | HTTP | Cuerpo |
|---|---|---|
| Las comprobaciones de Micronaut salen bien | 200 | `{"status":"UP"}` |
| Una comprobación da `DOWN`, como la del espacio libre en disco | 503 | `{"status":"DOWN"}` |

El 503 sale de `HealthEndpoint` y la comprobación del disco, de `DiskSpaceIndicator`, los dos en micronaut-management 3.0.0. No se probó con una llamada.

**Salida · lo que responde**

```json
{
  "status": "UP"
}
```

> **Importante.** Un `UP` no quiere decir que las tareas funcionen. En la prueba local, el servicio respondió `UP` aunque faltaban los días de cada tarea, y sin ellos ninguna puede trabajar. El resultado de las tareas se ve en el log y en los eventos de analítica. [BlockAccountParameter.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/parameter/BlockAccountParameter.java#L21-L28)

## Autenticación y autorización

`GET /health` no pide credenciales. El proyecto no incluye un módulo de seguridad ni filtros propios. [build.gradle · 35-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L35-L69)

CORS está activado sin lista de orígenes. [application.yml · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/application.yml#L4-L6)
