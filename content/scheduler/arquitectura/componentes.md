---
title: Organización del código
summary: Cómo está ordenado el código de Scheduler en anillos hexagonales y en qué orden los recorre una tarea.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Scheduler: qué parte arranca el trabajo, qué parte tiene las reglas del negocio y qué parte habla con la tabla y las colas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Scheduler
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    TAR["Tareas programadas"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    MOD["Constantes y mensaje de la cola"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    FIL["UserLogin: fila de la tabla"]
  end
  TAR -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| SVC
  SVC -->|"3. Usa"| PRT
  SVC -->|"4. Usa"| MOD
  ADP -->|"5. Implementa"| PRT
  SVC -.->|"6. Desviación"| FIL
  PRT -.->|"7. Desviación"| FIL
```

**Paso a paso del diagrama**

1. Cada tarea solo escribe en el log y llama a su handler. [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32)
2. El handler solo llama al servicio de dominio. [LockAccountHandler.java · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/application/handler/LockAccountHandler.java#L24-L26)
3. El servicio de dominio pide lo externo a través de puertos, que son interfaces del dominio. [LockAccountService.java · 37-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L37-L46)
4. El servicio de dominio usa las constantes y arma el mensaje de la cola de bloqueo. [LockAccountService.java · 69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L69), [LockAccountService.java · 86-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L86-L88)
5. Un adaptador de infraestructura implementa el puerto. [LoginDynamoDao.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L25-L26), [LoginDynamoRepository.java · 18-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L18-L19), [LockAccountUserAnalyticEvent.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/LockAccountUserAnalyticEvent.java#L25-L26)
6. Los tres servicios de dominio usan la clase de la fila de DynamoDB. [LockAccountService.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L20). Ver [Desviaciones del estilo](desviaciones.md).
7. Dos puertos también la usan. [LoginDao.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/dao/LoginDao.java#L11), [LoginRepository.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LoginRepository.java#L11). Ver [Desviaciones del estilo](desviaciones.md).

## Cómo recorre una tarea el código

El diagrama usa como ejemplo [Bloquear usuarios](../procesos/bloquear-usuarios.md), que pasa por todas las capas. Las otras dos tareas hacen lo mismo sin la cola de bloqueo.

```mermaid
flowchart TD
  accTitle: Capas del código de Scheduler
  accDescr: El recorrido de una tarea desde su horario hasta la tabla y las colas
  CRO["Horario cron"]
  TAR["Tarea programada"]
  HDL["Handler"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  EXT["Externos: DynamoDB y SQS"]
  EXC["Manejador de errores de tareas de Micronaut"]
  CRO -->|"1. Llega la hora"| TAR
  TAR -->|"2. Llama"| HDL
  HDL -->|"3. Llama"| SVC
  SVC -->|"4. Usa la interfaz"| PRT
  PRT -->|"5. Lo implementa"| ADP
  ADP -->|"6. DynamoDB o SQS"| EXT
  SVC -.->|"7. Error no atrapado"| EXC
```

**Paso a paso del diagrama**

1. Micronaut ejecuta el método cuando se cumple la expresión cron. [LockAccountScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27)
2. La tarea escribe en el log que empieza y llama al handler. [LockAccountScheduled.java · 28-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L28-L31)
3. El handler llama al servicio de dominio, sin agregar nada. [LockAccountHandler.java · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/application/handler/LockAccountHandler.java#L24-L26)
4. El servicio busca los usuarios, los marca y avisa, siempre por puertos. [LockAccountService.java · 48-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L48-L82)
5. Un adaptador implementa cada puerto. El de la cola de bloqueo no tiene clase: Micronaut lo genera. [LoginDynamoDao.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L25-L26), [LockAccountRepository.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L19-L24)
6. El adaptador lee o escribe en la tabla, o deja el mensaje. [LoginDynamoDao.java · 80-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L80-L85), [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61)
7. Ni la tarea ni el handler atrapan errores. `DefaultTaskExceptionHandler`, de Micronaut, escribe el error en el log, y la tarea vuelve a correr en su siguiente horario. Comprobado arrancando el servicio con una tarea que falla. [LockAccountScheduled.java · 28-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L28-L32)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Tarea programada | Entrada | `infraestructure/entry/points/scheduled` | Corre en su horario y llama al handler. Ver [Procesos asíncronos](../procesos/index.md) |
| Handler | Aplicación | `application/handler` | Llama al servicio de dominio de su tarea |
| Servicio de dominio | Dominio | `domain/service` | Pide los usuarios, los marca, los guarda y deja los eventos |
| Puerto | Dominio | `domain/port` | Interfaz con la que el dominio habla con la tabla, la cola de bloqueo y la analítica |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa los puertos: lee y filtra la tabla, guarda la fila y arma los eventos |
| Configuración | Infraestructura | `infraestructure/configuration` | Crea los clientes de DynamoDB y de SQS, y lee los días de cada tarea |

El detalle de cada tarea por capa está en la tabla Elementos de su página.
