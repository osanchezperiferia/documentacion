---
title: Inactivar usuarios
summary: Cómo marca el servicio como inactivos a los usuarios que llevan muchos días sin entrar, qué guarda y qué eventos deja.
---
# Inactivar usuarios

Marca como inactivo al usuario que lleva cierto número de días sin entrar al portal. La tarea corre sola en su horario, revisa a todos los usuarios y cambia la marca de los que cumplen los días. De cada cambio deja un evento de analítica. [DisableAccountScheduled.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26-L31), [DisableAccountService.java · 40-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L40-L44)

## Entrada

La tarea no recibe ningún mensaje. La dispara un horario cron, que llega en la propiedad `task.cron.disableAccountScheduled`. [DisableAccountScheduled.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26)

Trabaja con estos datos:

| Dato | Tipo | De dónde sale | Qué es |
|---|---|---|---|
| `task.cron.disableAccountScheduled` | Texto (cron) | Configuración | Cuándo corre la tarea. Sin ella, el servicio se apaga al arrancar |
| `block.account.inactive_days` | Número entero | Configuración | Cuántos días tienen que pasar. Sin ella, la tarea falla cada vez que corre |
| `loginDate` | Número | [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso) | Momento del último ingreso, en milisegundos desde 1970 |
| `inactive` | Texto | [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso) | La marca que dice si el usuario ya se procesó |

[DisableAccountScheduled.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26), [BlockAccountParameter.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/parameter/BlockAccountParameter.java#L21-L22), [LoginDynamoDao.java · 51-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L51-L54)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de la tarea que inactiva usuarios
  autonumber
  participant H as Horario
  participant S as Scheduler
  participant D as Tabla de acceso
  participant A as Cola de analítica
  H->>S: Llega la hora de la tarea
  S->>D: Pide todas las filas
  D-->>S: Devuelve los usuarios
  S->>S: Elige a los que cumplen los días y no están marcados
  opt Ningún usuario elegido
    S->>A: Evento: no hubo usuarios
  end
  loop Por cada usuario elegido
    S->>D: Guarda la fila con inactive en S
    S->>A: Evento con el usuario inactivado
  end
  S->>S: Vacía la lista de usuarios
```

**Paso a paso del diagrama**

1. Micronaut ejecuta la tarea, que llama al handler y este al servicio. [DisableAccountScheduled.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26-L31), [DisableAccountHandler.java · 23-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/application/handler/DisableAccountHandler.java#L23-L25)
2. Recorre la tabla completa, sin filtro ni índice. [LoginDynamoDao.java · 78-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L78-L85)
3. DynamoDB devuelve las filas, y el servicio las revisa una por una. [LoginDynamoDao.java · 85-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L85-L95) Ficha en el diccionario de datos: [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso).
4. Cuenta los días completos desde `loginDate`. Elige al usuario si son iguales o más que `block.account.inactive_days` y `inactive` está ausente, vacío o en `N`. [LoginDynamoDao.java · 87-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L87-L94), [LoginDynamoDao.java · 102-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L102-L133)
5. Si no eligió a nadie, deja un evento con `users-empty`. [DisableAccountService.java · 46-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L46-L56)
6. Pone `S` en `inactive` y guarda la fila completa. [DisableAccountService.java · 61-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L61-L62), [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61)
7. Deja un evento con los datos del usuario. [DisableAccountService.java · 64-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L64-L69)
8. Al terminar con todos, vacía la lista. [DisableAccountService.java · 71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L71)

### Flujo

```mermaid
flowchart LR
  accTitle: Decisiones de la tarea que inactiva usuarios
  B["Llega la hora: lee toda la tabla de acceso"] --> C{"¿Se leyó bien?"}
  C -->|"No: error de DynamoDB"| V["Vacía la lista y sigue"]
  C -->|"No: otro error"| X["La tarea se corta con error"]
  C -->|Sí| N{"¿Algún usuario cumple los días y no está marcado?"}
  V --> NE["Evento users-empty"]
  N -->|No| NE
  NE --> F["Vacía la lista: termina bien"]
  N -->|Sí| G["Toma un usuario, guarda inactive en S y envía su evento"]
  G --> H{"¿Se guardó y salió el evento?"}
  H -->|No| X
  H -->|Sí| M{"¿Quedan usuarios?"}
  M -->|Sí| G
  M -->|No| F
```

Si también falla el envío de `users-empty`, la tarea se corta con error. Lo que pasa en cada caso:

| Qué falla | Qué pasa | Evidencia |
|---|---|---|
| DynamoDB responde un error al leer | Escribe `Error when find all logins data` en el log, vacía la lista y sigue como si no hubiera usuarios. El evento sale como éxito, igual que cuando de verdad no hay ninguno | [LoginDynamoDao.java · 96-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L96-L99), [DisableAccountService.java · 47-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L47-L54) |
| Otro error al leer, como uno de red | La tarea se corta. Si ya había usuarios elegidos, quedan en la lista. Ver [Una sola lista para las tres tareas](index.md#una-sola-lista-para-las-tres-tareas) | [LoginDynamoDao.java · 79-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L79-L99) |
| `loginDate` falta | Cuenta 0 días, así que no elige al usuario | [LoginDynamoDao.java · 102-118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L102-L118) |
| No se puede guardar la fila | La tarea se corta. Ese usuario y los que faltaban no se procesan en esta ejecución, pero siguen en la lista. Ver [Una sola lista para las tres tareas](index.md#una-sola-lista-para-las-tres-tareas) | [DisableAccountService.java · 58-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L58-L72) |
| La fila no tiene `username` | La fila ya quedó marcada, pero armar el evento falla y la tarea se corta. El usuario sigue en la lista, y las tres tareas fallan en él cada vez que corren | [DisableAccountService.java · 61-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L61-L69) |
| No se puede enviar el evento | La fila queda marcada y la tarea se corta. El usuario sigue en la lista y la siguiente tarea lo procesa otra vez | [DisableAccountService.java · 61-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L61-L69) |

### Mensaje a la cola de analítica

Deja constancia de lo que hizo la tarea. El envío lo hace la librería `dale-portal-lib-analytics-queuer`.

- **Cola:** la de la propiedad `aws.sqs.analytic-queue`. No está en el repositorio y, si falta, la librería usa `dale-portal-sqs-analytics-kinesis-sender`. `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`

| Campo | Tipo | Origen |
|---|---|---|
| `version` | Texto | Configuración: `analytics-logging.version`, `1.0` |
| `eventCode` | Número | Configuración: `analytics-logging.event-type.disable-user-code`, `320001` |
| `eventMnemonic` | Texto | Configuración: `analytics-logging.event-type.disable-user-abbreviation`, `DISABLE_USER` |
| `eventName` | Texto | Configuración: `analytics-logging.event-type.disable-user`, `Disable user` |
| `timestamp` | Texto (fecha) | Generado: la hora actual |
| `result` | Booleano | Siempre `true` en esta tarea |
| `details` | Lista | Pares `key` y `value`. Ver la tabla siguiente |
| `audit.application` | Texto | Configuración: `analytics-logging.application-name`, `SCHEDULER` |
| `audit.channel` | Texto | Configuración: `analytics-logging.channel`, `PORTAL` |
| `audit.transactionId` | Texto | Generado: un UUID nuevo por evento |
| `audit.requestId` | Texto | Generado: un UUID nuevo por evento |
| `source` | Objeto | Vacío |

[DisableUserAnalyticEvent.java · 28-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/DisableUserAnalyticEvent.java#L28-L44), [DisableUserAnalyticEvent.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/DisableUserAnalyticEvent.java#L57-L88), [application.yml · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/application.yml#L26-L39)

El código también llena `clientIdType`, `clientId` y `advisorId` con texto vacío. Ninguno de los tres sale en el JSON, según la prueba hecha con la librería 3.0.0-0.3. [DisableUserAnalyticEvent.java · 76-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/DisableUserAnalyticEvent.java#L76-L85)

| Evento | `details` | Evidencia |
|---|---|---|
| Usuario inactivado | `username`, `inactive` y `login-date` | [DisableAccountService.java · 64-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L64-L69), [UserLogin.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L19-L24) |
| No hubo usuarios | `users-empty` con `users result is empty` | [DisableAccountService.java · 46-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L46-L56), [CommonConstant.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/CommonConstant.java#L13), [LoginsState.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/exception/LoginsState.java#L16) |

**Estructura · lo que envía.** Los valores son de ejemplo:

```json
{
  "version": "1.0",
  "eventCode": 320001,
  "eventMnemonic": "DISABLE_USER",
  "eventName": "Disable user",
  "timestamp": "2026-01-15T08:00:00.000-0500",
  "result": true,
  "details": [
    {
      "key": "username",
      "value": "usuario.prueba"
    },
    {
      "key": "inactive",
      "value": "S"
    },
    {
      "key": "login-date",
      "value": "1733800000000"
    }
  ],
  "audit": {
    "application": "SCHEDULER",
    "channel": "PORTAL",
    "transactionId": "00000000-0000-0000-0000-000000000002",
    "requestId": "00000000-0000-0000-0000-000000000001"
  },
  "source": {}
}
```

El orden de `details` puede cambiar de un evento a otro.

## Dónde se guarda

En la tabla de acceso, en la misma fila del usuario. No se crea ninguna fila ni se guarda un historial de la tarea. Ficha en el diccionario de datos: [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de acceso | Tabla de DynamoDB con una fila por usuario. Su nombre está fijo en el código | [CommonConstant.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/CommonConstant.java#L21) |
| Clave | `id` | [UserLogin.java · 72-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L72-L75) |
| `inactive` | Pasa a `S` | [DisableAccountService.java · 61-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L61-L62), [UserLogin.java · 92-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L92-L95) |

Guardar reemplaza la fila completa. Lo que eso implica está en el aviso de [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tarea programada | Corre en el horario de `task.cron.disableAccountScheduled`, escribe en el log cuándo empieza y termina, y llama al handler | [DisableAccountScheduled.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26-L31) |
| Handler | Llama al servicio de dominio | [DisableAccountHandler.java · 23-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/application/handler/DisableAccountHandler.java#L23-L25) |
| Servicio de dominio | Pide los usuarios, los marca y deja los eventos | [DisableAccountService.java · 40-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L40-L44), [DisableAccountService.java · 58-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L58-L72) |
| Lectura de la tabla | `LoginDynamoDao`: recorre la tabla y elige a los usuarios | [LoginDynamoDao.java · 51-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L51-L54), [LoginDynamoDao.java · 78-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L78-L133) |
| Escritura de la tabla | `LoginDynamoRepository`: guarda la fila completa | [LoginDynamoRepository.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L32-L35), [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61) |
| Fila de la tabla | `UserLogin`. Ver [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso) | [UserLogin.java · 16-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L16-L34) |
| Días de la tarea | `BlockAccountParameter` lee `block.account.inactive_days` | [BlockAccountParameter.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/parameter/BlockAccountParameter.java#L21-L22) |
| Evento de analítica | Arma el evento y lo entrega a la librería. Ver [Mensaje a la cola de analítica](#mensaje-a-la-cola-de-analítica) | [DisableUserAnalyticEvent.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/DisableUserAnalyticEvent.java#L57-L88) |
