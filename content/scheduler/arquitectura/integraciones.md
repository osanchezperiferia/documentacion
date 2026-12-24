---
title: Integraciones
summary: Las colas en las que escribe Scheduler y de dónde trae su configuración, con su nombre y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Scheduler envía fuera: los mensajes que deja en dos colas. También dice de dónde trae su configuración. El cuerpo de cada mensaje está en la sección enlazada en *Detalle*.

El servicio no lee colas ni llama a otros sistemas por HTTP.

## Colas

| Cola | Nombre | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Cola de bloqueo de cuentas | `aws.sqs.lock-account-queue`; no está en el repositorio y no tiene valor por defecto · [LockAccountRepository.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23) | Escribe | Avisar de cada usuario bloqueado, con el usuario cifrado | [Bloquear usuarios](../procesos/bloquear-usuarios.md#mensaje-a-la-cola-de-bloqueo-de-cuentas) |
| Cola de analítica | `aws.sqs.analytic-queue`; no está en el repositorio y la librería pone por defecto `dale-portal-sqs-analytics-kinesis-sender` · `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` | Escribe | Dejar un evento por cada usuario marcado, o uno que dice que no hubo usuarios | [Inactivar usuarios](../procesos/inactivar-usuarios.md#mensaje-a-la-cola-de-analítica), [Bloquear usuarios](../procesos/bloquear-usuarios.md#mensaje-a-la-cola-de-analítica), [Vencer contraseñas](../procesos/vencer-contrasenas.md#mensaje-a-la-cola-de-analítica) |

Las dos colas se escriben con Micronaut JMS y el cliente de SQS que crea la aplicación. Ese cliente usa siempre la región `US_EAST_2`, fija en el código, así que las colas tienen que estar en esa región. [SqsConfiguration.java · 23-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/aws/sqs/SqsConfiguration.java#L23-L34)

La propiedad y el nombre por defecto de la cola de analítica se comprobaron en la versión 3.0.0-0.3 de la librería, la que se usa en local. `build.gradle` pide la 3.0.0-0.1, que no está entre los `.jar` disponibles. Ver [Librerías internas](../primeros-pasos/correr-en-local.md#librerías-internas). [build.gradle · 51-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L51-L53)

## Otros

| Integración | Para qué | Cómo se usa | Evidencia |
|---|---|---|---|
| Parameter Store | Traer al arrancar las propiedades que no están en el repositorio, como los horarios y los días de cada tarea | Micronaut la lee bajo la ruta de `rootHierarchyPath`. Ver [Cómo se carga](../configuracion/index.md) | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L44) |

La tabla de DynamoDB está en [Datos](datos.md).
