---
title: Con quién se comunica
summary: Qué pone a trabajar a Scheduler y con qué sistemas habla.
---
# Con quién se comunica

Esta página muestra a Scheduler como una sola caja y, alrededor, qué lo pone a trabajar y a quién le deja mensajes. Sirve para saber de quién depende el servicio. Casi todo su trabajo empieza solo, por un horario; no hay una petición de una persona ni de otro sistema detrás.

Vista de contexto, C4 nivel 1. El detalle de cada cola está en [Integraciones](integraciones.md). La tabla y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Scheduler
  accDescr: Qué pone a trabajar a Scheduler y en qué colas escribe
  HOR["Horario de las tareas<br/>tres expresiones cron"]
  CLI["Cliente de la API"]
  SCH(["Scheduler"])
  BLO["Cola de bloqueo<br/>de cuentas"]
  ANA["Cola de analítica"]
  HOR -->|"1. Llega la hora"| SCH
  CLI -->|"2. HTTP: GET /health"| SCH
  SCH -->|"3. SQS"| BLO
  SCH -->|"4. SQS"| ANA
```

**Paso a paso del diagrama**

1. Cada tarea corre cuando se cumple su expresión cron. Ver [Procesos asíncronos](../procesos/index.md). [DisableAccountScheduled.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26-L31), [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32), [ExpirePassScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/ExpirePassScheduled.java#L27-L32)
2. El único endpoint es el de salud, que publica Micronaut. Ver [API](../api/index.md). [build.gradle · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L41)
3. Al bloquear a un usuario, deja el usuario cifrado en la cola de bloqueo de cuentas. [LockAccountService.java · 84-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L84-L88), [LockAccountRepository.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23-L24)
4. Las tres tareas dejan eventos en la cola de analítica, con una librería interna. [DisableUserAnalyticEvent.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/DisableUserAnalyticEvent.java#L57-L88), [LockAccountUserAnalyticEvent.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/LockAccountUserAnalyticEvent.java#L57-L88), [ExpiredPassUserAnalyticEvent.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/ExpiredPassUserAnalyticEvent.java#L57-L88)

El servicio no llama a otros sistemas por HTTP: el proyecto incluye el cliente HTTP de Micronaut, pero ningún código lo usa. [build.gradle · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L37)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Scheduler | El microservicio: una sola aplicación Micronaut con tres tareas programadas. Ver [Piezas del servicio](contenedores.md) | [Application.java · 13-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L13-L18) |
| Horario de las tareas | Tres expresiones cron, una por tarea, que llegan de la configuración. Ver [Propiedades](../configuracion/propiedades.md#tareas-programadas) | [DisableAccountScheduled.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26), [LockAccountScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27), [ExpirePassScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/ExpirePassScheduled.java#L27) |
| Cliente de la API | Pide `GET /health` para saber si el servicio está arriba. Ver [API](../api/index.md) | [build.gradle · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L41) |
| Cola de bloqueo de cuentas | Recibe un mensaje por cada usuario bloqueado. Ver [Integraciones](integraciones.md#colas) | [LockAccountRepository.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23-L24) |
| Cola de analítica | Recibe los eventos de las tres tareas. Ver [Integraciones](integraciones.md#colas) | [LockAccountUserAnalyticEvent.java · 46-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/LockAccountUserAnalyticEvent.java#L46-L59) |
