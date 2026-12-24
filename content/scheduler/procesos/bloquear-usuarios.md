---
title: Bloquear usuarios
summary: Cómo bloquea el servicio a los usuarios que llevan muchos días sin entrar, qué guarda, qué mensaje deja en la cola de bloqueo y qué eventos envía.
---
# Bloquear usuarios

Bloquea al usuario que lleva cierto número de días sin entrar al portal. La tarea corre sola en su horario, revisa a todos los usuarios y marca a los que cumplen los días. Por cada uno deja un mensaje en la cola de bloqueo de cuentas y eventos de analítica. [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32), [LockAccountService.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L48-L52)

## Entrada

La tarea no recibe ningún mensaje. La dispara un horario cron, que llega en la propiedad `task.cron.lockAccountScheduled`. [LockAccountScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27)

Trabaja con estos datos:

| Dato | Tipo | De dónde sale | Qué es |
|---|---|---|---|
| `task.cron.lockAccountScheduled` | Texto (cron) | Configuración | Cuándo corre la tarea. Sin ella, el servicio se apaga al arrancar |
| `block.account.lock_days` | Número entero | Configuración | Cuántos días tienen que pasar. Sin ella, la tarea falla cada vez que corre |
| `loginDate` | Número | [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso) | Momento del último ingreso, en milisegundos desde 1970 |
| `lock` | Texto | [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso) | La marca que dice si el usuario ya se procesó |

[LockAccountScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27), [BlockAccountParameter.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/parameter/BlockAccountParameter.java#L24-L25), [LoginDynamoDao.java · 62-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L62-L65)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de la tarea que bloquea usuarios
  autonumber
  participant H as Horario
  participant S as Scheduler
  participant D as Tabla de acceso
  participant L as Cola de bloqueo de cuentas
  participant A as Cola de analítica
  H->>S: Llega la hora de la tarea
  S->>D: Pide todas las filas
  D-->>S: Devuelve los usuarios
  S->>S: Elige a los que cumplen los días y no están marcados
  opt Ningún usuario elegido
    S->>A: Evento: no hubo usuarios
  end
  loop Por cada usuario elegido
    S->>D: Guarda la fila con lock en S
    S->>A: Evento con el usuario bloqueado
    S->>L: Mensaje con el usuario cifrado
    S->>A: Evento con el resultado del mensaje
  end
  S->>S: Vacía la lista de usuarios
```

**Paso a paso del diagrama**

1. Micronaut ejecuta la tarea, que llama al handler y este al servicio. [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32), [LockAccountHandler.java · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/application/handler/LockAccountHandler.java#L24-L26)
2. Recorre la tabla completa, sin filtro ni índice. [LoginDynamoDao.java · 78-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L78-L85)
3. DynamoDB devuelve las filas, y el servicio las revisa una por una. [LoginDynamoDao.java · 85-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L85-L95) Ficha en el diccionario de datos: [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso).
4. Cuenta los días completos desde `loginDate`. Elige al usuario si son iguales o más que `block.account.lock_days` y `lock` está ausente, vacío o en `N`. [LoginDynamoDao.java · 87-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L87-L94), [LoginDynamoDao.java · 102-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L102-L133)
5. Si no eligió a nadie, deja un evento con `users-empty`. [LockAccountService.java · 54-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L54-L64)
6. Pone `S` en `lock` y guarda la fila completa. [LockAccountService.java · 69-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L69-L70), [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61)
7. Deja un evento con los datos del usuario. [LockAccountService.java · 72-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L72-L77)
8. Deja en la cola de bloqueo el usuario cifrado. [LockAccountService.java · 84-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L84-L88)
9. Deja otro evento: de éxito si el mensaje se envió, o de error si no. [LockAccountService.java · 90-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L90-L107)
10. Al terminar con todos, vacía la lista. [LockAccountService.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L81)

### Flujo

```mermaid
flowchart LR
  accTitle: Decisiones de la tarea que bloquea usuarios
  B["Llega la hora: lee toda la tabla de acceso"] --> C{"¿Se leyó bien?"}
  C -->|"No: error de DynamoDB"| V["Vacía la lista y sigue"]
  C -->|"No: otro error"| X["La tarea se corta con error"]
  C -->|Sí| N{"¿Algún usuario cumple los días y no está marcado?"}
  V --> NE["Evento users-empty"]
  N -->|No| NE
  NE --> F["Vacía la lista: termina bien"]
  N -->|Sí| G["Toma un usuario, guarda lock en S y envía su evento"]
  G --> H{"¿Se guardó y salió el evento?"}
  H -->|No| X
  H -->|Sí| L["Envía el usuario cifrado a la cola de bloqueo"]
  L --> L2{"¿Salieron el mensaje y su evento de éxito?"}
  L2 -->|Sí| M{"¿Quedan usuarios?"}
  L2 -->|No| LE["Evento de error: disable-enqueue-failure"]
  LE -->|Si sale| M
  LE -->|Si no sale| X
  M -->|Sí| G
  M -->|No| F
```

Si también falla el envío de `users-empty`, la tarea se corta con error. Lo que pasa en cada caso:

| Qué falla | Qué pasa | Evidencia |
|---|---|---|
| DynamoDB responde un error al leer | Escribe `Error when find all logins data` en el log, vacía la lista y sigue como si no hubiera usuarios. El evento sale como éxito, igual que cuando de verdad no hay ninguno | [LoginDynamoDao.java · 96-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L96-L99), [LockAccountService.java · 55-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L55-L62) |
| Otro error al leer, como uno de red | La tarea se corta. Si ya había usuarios elegidos, quedan en la lista. Ver [Una sola lista para las tres tareas](index.md#una-sola-lista-para-las-tres-tareas) | [LoginDynamoDao.java · 79-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L79-L99) |
| `loginDate` falta | Cuenta 0 días, así que no elige al usuario | [LoginDynamoDao.java · 102-118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L102-L118) |
| No se puede guardar la fila | La tarea se corta. Ese usuario y los que faltaban no se procesan en esta ejecución, pero siguen en la lista. Ver [Una sola lista para las tres tareas](index.md#una-sola-lista-para-las-tres-tareas) | [LockAccountService.java · 66-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L66-L82) |
| La fila no tiene `username` | La fila ya quedó marcada, pero armar el evento falla y la tarea se corta. El usuario sigue en la lista, y las tres tareas fallan en él cada vez que corren | [LockAccountService.java · 69-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L69-L77) |
| No se puede enviar el evento | La fila queda marcada y la tarea se corta. El usuario sigue en la lista y la siguiente tarea lo procesa otra vez | [LockAccountService.java · 69-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L69-L77) |
| No se puede enviar el mensaje a la cola de bloqueo | Escribe `ERROR COMMUNICATION WITH THE QUEUE` en el log, deja un evento de error y sigue con el siguiente usuario | [LockAccountService.java · 97-108](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L97-L108), [QueueCommunicationState.java · 15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/validation/QueueCommunicationState.java#L15) |
| La fila no tiene `encryptedUser` | El mensaje se envía sin usuario, con el cuerpo `{}`, y su evento sale como éxito. Comprobado con el conversor JSON de Micronaut 3.0.0 | [LockAccountService.java · 84-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L84-L96), [DisableUserModel.java · 15-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/DisableUserModel.java#L15-L20) |
| El mensaje se envió, pero su evento de éxito no | Deja un evento de error aunque el mensaje sí está en la cola. Si ese tampoco sale, la tarea se corta | [LockAccountService.java · 85-108](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L85-L108) |

> **Advertencia.** Si falla el envío a la cola de bloqueo y la tarea termina bien, el mensaje no se reintenta. El usuario ya quedó con `lock` en `S` y la lista se vacía. Si la tarea se corta, sus usuarios siguen en la lista: la siguiente ejecución de Bloquear usuarios los procesa otra vez y repite los mensajes ya enviados. Pero si antes termina bien otra tarea, la lista se vacía y los mensajes pendientes no salen. Ver [Una sola lista para las tres tareas](index.md#una-sola-lista-para-las-tres-tareas). [LockAccountService.java · 69-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L69-L79), [LoginDynamoDao.java · 92-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L92-L94)

### Mensaje a la cola de bloqueo de cuentas

Avisa qué usuario se bloqueó, un mensaje por usuario.

- **Cola:** la de la propiedad `aws.sqs.lock-account-queue`. No está en el repositorio ni tiene valor por defecto. Si falta, el envío falla como en la tabla de arriba. [LockAccountRepository.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23-L24)

| Campo | Tipo | Origen |
|---|---|---|
| `username` | Texto | Tabla de acceso: `encryptedUser`, el usuario cifrado. No es el atributo `username`. Si la fila no lo tiene, el campo no sale |

[LockAccountService.java · 86-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L86-L88), [DisableUserModel.java · 15-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/DisableUserModel.java#L15-L20)

**Estructura · lo que envía**

```json
{
  "username": "<usuario cifrado>"
}
```

### Mensaje a la cola de analítica

Deja constancia de lo que hizo la tarea. El envío lo hace la librería `dale-portal-lib-analytics-queuer`.

- **Cola:** la de la propiedad `aws.sqs.analytic-queue`. No está en el repositorio y, si falta, la librería usa `dale-portal-sqs-analytics-kinesis-sender`. `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`

| Campo | Tipo | Origen |
|---|---|---|
| `version` | Texto | Configuración: `analytics-logging.version`, `1.0` |
| `eventCode` | Número | Configuración: `analytics-logging.event-type.lock-account-user-code`, `320003` |
| `eventMnemonic` | Texto | Configuración: `analytics-logging.event-type.lock-account-user-abbreviation`, `LOCK_ACCOUNT_USER` |
| `eventName` | Texto | Configuración: `analytics-logging.event-type.lock-account-user`, `Lock account user` |
| `timestamp` | Texto (fecha) | Generado: la hora actual |
| `result` | Booleano | `false` si falla el mensaje a la cola de bloqueo; `true` en los demás eventos |
| `details` | Lista | Pares `key` y `value`. Ver la tabla siguiente |
| `audit.application` | Texto | Configuración: `analytics-logging.application-name`, `SCHEDULER` |
| `audit.channel` | Texto | Configuración: `analytics-logging.channel`, `PORTAL` |
| `audit.transactionId` | Texto | Generado: un UUID nuevo por evento |
| `audit.requestId` | Texto | Generado: un UUID nuevo por evento |
| `source` | Objeto | Vacío |

[LockAccountUserAnalyticEvent.java · 28-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/LockAccountUserAnalyticEvent.java#L28-L44), [LockAccountUserAnalyticEvent.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/LockAccountUserAnalyticEvent.java#L57-L88), [application.yml · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/application.yml#L26-L39)

El código también llena `clientIdType`, `clientId` y `advisorId` con texto vacío. Ninguno de los tres sale en el JSON, según la prueba hecha con la librería 3.0.0-0.3. [LockAccountUserAnalyticEvent.java · 76-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/LockAccountUserAnalyticEvent.java#L76-L85)

| Evento | `details` | Evidencia |
|---|---|---|
| Usuario bloqueado | `username`, `lock` y `login-date` | [LockAccountService.java · 72-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L72-L77), [UserLogin.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L19-L24) |
| No hubo usuarios | `users-empty` con `users result is empty` | [LockAccountService.java · 54-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L54-L64), [CommonConstant.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/CommonConstant.java#L13), [LoginsState.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/exception/LoginsState.java#L16) |
| Mensaje enviado a la cola de bloqueo | `disable-enqueue-successfully` con `the user was successfully enqueue`, y `username` | [LockAccountService.java · 90-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L90-L96), [CommonConstant.java · 14-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/CommonConstant.java#L14-L16) |
| Falló el mensaje a la cola de bloqueo | `disable-enqueue-failure` con `the user was successfully enqueue`, y `username` | [LockAccountService.java · 101-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L101-L107), [CommonConstant.java · 18-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/CommonConstant.java#L18-L19) |

> **Nota.** El evento de fallo lleva el texto de éxito. El código tiene un texto propio para el fallo, `the user can not be enqueue`, pero no lo usa. Para saber si falló hay que mirar `result` o la clave `disable-enqueue-failure`. [LockAccountService.java · 104-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L104-L105), [CommonConstant.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/CommonConstant.java#L19)

**Estructura · lo que envía.** Los valores son de ejemplo:

```json
{
  "version": "1.0",
  "eventCode": 320003,
  "eventMnemonic": "LOCK_ACCOUNT_USER",
  "eventName": "Lock account user",
  "timestamp": "2026-01-15T08:00:00.000-0500",
  "result": true,
  "details": [
    {
      "key": "username",
      "value": "usuario.prueba"
    },
    {
      "key": "lock",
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
| `lock` | Pasa a `S` | [LockAccountService.java · 69-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L69-L70), [UserLogin.java · 97-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L97-L100) |

Guardar reemplaza la fila completa. Lo que eso implica está en el aviso de [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tarea programada | Corre en el horario de `task.cron.lockAccountScheduled`, escribe en el log cuándo empieza y termina, y llama al handler | [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32) |
| Handler | Llama al servicio de dominio | [LockAccountHandler.java · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/application/handler/LockAccountHandler.java#L24-L26) |
| Servicio de dominio | Pide los usuarios, los marca y deja los eventos | [LockAccountService.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L48-L52), [LockAccountService.java · 66-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L66-L82) |
| Lectura de la tabla | `LoginDynamoDao`: recorre la tabla y elige a los usuarios | [LoginDynamoDao.java · 62-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L62-L65), [LoginDynamoDao.java · 78-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L78-L133) |
| Escritura de la tabla | `LoginDynamoRepository`: guarda la fila completa | [LoginDynamoRepository.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L42-L45), [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61) |
| Fila de la tabla | `UserLogin`. Ver [Tabla de acceso](../arquitectura/datos.md#tabla-de-acceso) | [UserLogin.java · 16-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L16-L34) |
| Días de la tarea | `BlockAccountParameter` lee `block.account.lock_days` | [BlockAccountParameter.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/parameter/BlockAccountParameter.java#L24-L25) |
| Productor de la cola de bloqueo | Interfaz con la que Micronaut deja el mensaje en SQS. Ver [Mensaje a la cola de bloqueo de cuentas](#mensaje-a-la-cola-de-bloqueo-de-cuentas) | [LockAccountRepository.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L19-L24) |
| Mensaje de la cola de bloqueo | `DisableUserModel`, con un solo campo | [DisableUserModel.java · 15-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/DisableUserModel.java#L15-L20) |
| Cliente de SQS | Se conecta a SQS en la región `US_EAST_2`, fija en el código | [SqsConfiguration.java · 23-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/aws/sqs/SqsConfiguration.java#L23-L34) |
| Evento de analítica | Arma el evento y lo entrega a la librería. Ver [Mensaje a la cola de analítica](#mensaje-a-la-cola-de-analítica) | [LockAccountUserAnalyticEvent.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/LockAccountUserAnalyticEvent.java#L57-L88) |
