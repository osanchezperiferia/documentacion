---
title: Procesos asíncronos
summary: Las tres tareas que Scheduler corre solo, en su horario, y qué pasa cuando una falla.
---
# Procesos asíncronos

Lo que hace el servicio cuando llega la hora de cada tarea, sin que nadie lo llame. Son tres tareas y las tres siguen los mismos pasos: leer a todos los usuarios, elegir a los que cumplen los días, marcarlos y dejar constancia. Están en `infraestructure/entry/points/scheduled`.

| Proceso | Horario (propiedad) | Qué cambia | Estado | Ver |
|---|---|---|---|---|
| Inactivar usuarios | `task.cron.disableAccountScheduled` | `inactive` pasa a `S` | Activo | [Inactivar usuarios](inactivar-usuarios.md) |
| Bloquear usuarios | `task.cron.lockAccountScheduled` | `lock` pasa a `S` | Activo | [Bloquear usuarios](bloquear-usuarios.md) |
| Vencer contraseñas | `task.cron.expirePassScheduled` | `pwExpired` pasa a `S` | Activo | [Vencer contraseñas](vencer-contrasenas.md) |

[DisableAccountScheduled.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26-L31), [LockAccountScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27-L32), [ExpirePassScheduled.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/ExpirePassScheduled.java#L27-L32)

El servicio no lee ninguna cola. Los horarios no están en el repositorio: llegan de Parameter Store. Ver [Propiedades](../configuracion/propiedades.md#tareas-programadas).

## Qué pasa si falla una tarea

Las tareas no atrapan errores, salvo dos: el que da DynamoDB al leer la tabla y el envío a la cola de bloqueo. Cualquier otro error corta la tarea. [LoginDynamoDao.java · 96-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L96-L99), [LockAccountService.java · 97-108](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L97-L108)

- **Queda en el log:** Micronaut escribe `Error invoking scheduled task` con el error. Lo hace `DefaultTaskExceptionHandler` de micronaut-context 3.0.0.
- **Se repite:** la tarea vuelve a correr en su siguiente horario. Se comprobó arrancando el servicio con una tarea que falla.
- **Los usuarios ya guardados quedan marcados:** no se deshace nada. Tampoco se vacía la lista de usuarios, y eso afecta a las tareas siguientes, como explica la próxima sección. [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61)

## Una sola lista para las tres tareas

La clase que lee la tabla guarda a los usuarios elegidos en una lista que vive tanto como el servicio, y las tres tareas usan esa misma lista. Cada tarea la vacía al terminar bien. [LoginDynamoDao.java · 25-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L25-L43), [DisableAccountService.java · 71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L71), [LockAccountService.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L81), [ExpirePassService.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/ExpirePassService.java#L73)

Si una tarea se corta, la lista conserva a todos sus usuarios: los ya procesados, el que falló y los que faltaban. La siguiente tarea agrega los suyos y los recorre todos desde el primero. Eso tiene tres efectos:

- **Se repite trabajo:** los ya procesados se guardan otra vez, con otro evento de analítica. Si la que corre es Bloquear usuarios, también repite su mensaje en la cola de bloqueo. [LockAccountService.java · 66-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L66-L82)
- **Las tareas se atascan:** si una fila siempre falla, las tres tareas se cortan en ella cada vez que corren. Los usuarios que van detrás no se procesan. Pasa, por ejemplo, si Vencer contraseñas elige una fila sin `loginDate`. [DisableAccountService.java · 58-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/DisableAccountService.java#L58-L72), [ExpirePassService.java · 59-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/ExpirePassService.java#L59-L74)
- **Se guardan datos viejos:** la fila se guarda como se leyó en la ejecución que se cortó. Pisa lo que haya cambiado desde entonces, como un ingreso nuevo. [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61)

La lista solo se vacía cuando una tarea termina bien, cuando DynamoDB responde un error al leer o cuando se reinicia el servicio. La repetición y el atasco se comprobaron con una prueba en una copia local, con la tabla y las colas simuladas. [LoginDynamoDao.java · 96-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L96-L99)

> **Advertencia.** Si una tarea se corta antes de vaciar la lista, sus usuarios siguen ahí y la siguiente tarea también los procesa. Por ejemplo, un usuario elegido para vencer su contraseña puede terminar bloqueado. Lo mismo puede pasar si dos tareas corren a la vez. [LoginDynamoDao.java · 78-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L78-L95), [LockAccountService.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/service/LockAccountService.java#L48-L52)

## Los días de cada tarea no deben coincidir

El código decide qué fecha y qué marca revisar comparando los días de la tarea con los de las otras, no por la tarea que corre. [LoginDynamoDao.java · 87-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L87-L90), [LoginDynamoDao.java · 125-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/dao/LoginDynamoDao.java#L125-L133)

| Si coinciden | Qué pasa |
|---|---|
| Inactivar y vencer contraseñas | Inactivar mira la fecha y la marca de la contraseña, en lugar del último ingreso y de `inactive` |
| Bloquear y vencer contraseñas | Bloquear mira la fecha y la marca de la contraseña, en lugar del último ingreso y de `lock` |
| Inactivar y bloquear | Inactivar mira la marca `lock` en lugar de `inactive`: no inactiva a los ya bloqueados y repite a los ya inactivos sin bloquear |
