---
title: Piezas del servicio
summary: Las piezas que forman Scheduler y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de Scheduler y muestra sus piezas: las tareas que corren solas, la tabla que revisan y cambian, las colas en las que escriben y de dónde sale la configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Scheduler
  accDescr: Las tareas programadas, el endpoint de salud, la tabla, las colas y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Scheduler · una aplicación Micronaut"]
    SAL["Endpoint de salud"]
    INA["Tarea Inactivar usuarios"]
    BLO["Tarea Bloquear usuarios"]
    VEN["Tarea Vencer contraseñas"]
  end
  subgraph DDB["DynamoDB"]
    TAC[("Tabla de acceso")]
  end
  QBL["Cola de bloqueo de cuentas<br/>(SQS)"]
  QAN["Cola de analítica<br/>(SQS)"]
  PST["Parameter Store"]
  CLI -->|"1. HTTP"| SAL
  INA -->|"2. Lee y escribe"| TAC
  BLO -->|"3. Lee y escribe"| TAC
  VEN -->|"4. Lee y escribe"| TAC
  BLO -->|"5. SQS"| QBL
  INA -->|"6. SQS"| QAN
  BLO -->|"7. SQS"| QAN
  VEN -->|"8. SQS"| QAN
  APP -->|"9. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente pide `GET /health`, que publica `micronaut-management`. [build.gradle · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L41)
2. La tarea lee toda la tabla y marca `inactive` en los usuarios que cumplen los días. [LoginDynamoDao.java · 51-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L51-L54), [DisableAccountService.java · 58-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L58-L72)
3. La tarea lee toda la tabla y marca `lock`. [LoginDynamoDao.java · 62-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L62-L65), [LockAccountService.java · 66-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L66-L82)
4. La tarea lee toda la tabla y marca `pwExpired`. [LoginDynamoDao.java · 73-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L73-L76), [ExpirePassService.java · 59-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/ExpirePassService.java#L59-L74)
5. Por cada usuario bloqueado deja un mensaje en la cola de `aws.sqs.lock-account-queue`. [LockAccountService.java · 84-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L84-L88), [LockAccountRepository.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23-L24)
6. Deja un evento por cada usuario inactivado. [DisableAccountService.java · 64-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L64-L69)
7. Deja un evento por cada usuario bloqueado y otro con el resultado del mensaje a la cola de bloqueo. [LockAccountService.java · 72-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L72-L79), [LockAccountService.java · 90-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L90-L107)
8. Deja un evento por cada contraseña vencida. [ExpirePassService.java · 65-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/ExpirePassService.java#L65-L71)
9. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L4-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Scheduler | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta las tareas y el endpoint de salud | [Application.java · 13-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L13-L18), [build.gradle · 7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L7) |
| Endpoint de salud | Servidor HTTP de Micronaut (Netty) | `GET /health`. No hay controladores propios. Ver [API](../api/index.md) | [build.gradle · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L25), [build.gradle · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L41) |
| Tareas programadas | `@Scheduled` de Micronaut | Tres tareas, una por proceso. Ver [Procesos asíncronos](../procesos/index.md) | [DisableAccountScheduled.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26-L31), [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32), [ExpirePassScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/ExpirePassScheduled.java#L27-L32) |
| Tabla de acceso | DynamoDB | Una fila por usuario del portal. Ver [Datos](datos.md) | [CommonConstant.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/model/constants/CommonConstant.java#L21), [UserLogin.java · 16-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/response/UserLogin.java#L16-L34) |
| Cliente de DynamoDB | AWS SDK v2, cliente mejorado | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [DynamodbConfiguration.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L29-L39), [build.gradle · 48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L48) |
| Cola de bloqueo de cuentas | SQS | Donde se deja cada usuario bloqueado. Propiedad `aws.sqs.lock-account-queue` | [LockAccountRepository.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23-L24) |
| Cola de analítica | SQS, con `dale-portal-lib-analytics-queuer` | Donde quedan los eventos. Propiedad `aws.sqs.analytic-queue`, con un valor por defecto en la librería | [build.gradle · 51-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L51-L53) |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación, con la región `US_EAST_2` fija en el código | [SqsConfiguration.java · 23-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/aws/sqs/SqsConfiguration.java#L23-L34) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como los horarios y los días de cada tarea | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L44) |
