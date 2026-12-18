---
title: Con quién se comunica
summary: Qué recibe Deposit Management y con qué servicios y colas habla, agrupados por plataforma.
---
# Con quién se comunica

Esta página muestra a Deposit Management como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si DALE falla o cambia, la inscripción y las consultas dejan de funcionar.

Vista de contexto, C4 nivel 1. Cada caja agrupa servicios del mismo dueño o plataforma; cada llamada y propiedad está en [Integraciones](integraciones.md). La caché, las tablas, el certificado y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Deposit Management
  accDescr: Por dónde recibe trabajo Deposit Management y con qué servicios y colas habla
  CLI["Cliente de la API"]
  DM(["Deposit Management"])
  DALE["DALE<br/>inscripción, ciudades, usuarios y existencia"]
  DALET["Servicio de token de DALE"]
  DALEF["Servicio de token de la consulta de usuario"]
  COLA["Cola de analítica<br/>(SQS)"]
  CLI -->|"1. HTTP/JSON"| DM
  DM -->|"2. HTTP con certificado"| DALE
  DM -->|"3. HTTP con certificado"| DALET
  DM -->|"4. Desconocido"| DALEF
  DM -->|"5. JMS sobre SQS"| COLA
```

**Paso a paso del diagrama**

1. El cliente de la API llama a uno de los cuatro endpoints por HTTP. Ver [API](../api/index.md). [CustomerController.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L38), [EnrollmentController.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L35)
2. El servicio llama a DALE para inscribir a la persona paso a paso, buscar su ciudad, consultar un usuario y saber si el usuario ya tiene producto. [DaleLowLevelClient.java · 47-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L47-L108)
3. Antes de cada llamada a DALE, salvo la consulta de usuario, la librería `dale-pasarela-commons` pide un token de acceso, salvo que tenga uno vigente guardado. [TokenUtil.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L28-L38), `Util.class` y `DaleTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar`
4. Para la consulta de usuario, la librería pide el token con `daleFinalVersionTokenResponse`. Ese método no está en ninguna versión disponible de la librería: no se sabe a qué servicio llama. [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50)
5. Durante la inscripción envía eventos de analítica a una cola de SQS, por la librería `dale-portal-lib-analytics-queuer`. [EnrollmentAnalyticsEventAdapter.java · 39-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L39-L102), `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`

No se puede saber a qué URL ni con qué datos pide la librería el token de la consulta de usuario: `Util.daleFinalVersionTokenResponse` no está en los `.jar` disponibles de `dale-pasarela-commons`. Ver [Inconsistencias](../configuracion/inconsistencias.md).

Además, el servicio lee el usuario y el comercio en Redis, lee y escribe los intentos y la ciudad en DynamoDB, y la librería guarda ahí el token de DALE. Son almacenes, no servicios: están en [Piezas del servicio](contenedores.md) y en [Datos](datos.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Deposit Management | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 16-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L16-L28) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [CustomerController.java · 74-123](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L74-L123), [EnrollmentController.java · 100-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L100-L128) |
| DALE | Recibe los pasos de la inscripción, da la lista de ciudades, da los datos de un usuario por su celular y dice si un cliente ya tiene producto | [DaleLowLevelClient.java · 39-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L39-L108) |
| Servicio de token de DALE | Da el token de acceso que va en la cabecera `Authorization` de las llamadas a DALE | [TokenUtil.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L28-L38), `DaleTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Servicio de token de la consulta de usuario | Da el token de la llamada `/user-info`. Lo pide un método que no está en las librerías disponibles | [DaleLowLevelClient.java · 89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L89), [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50) |
| Cola de analítica | Cola de SQS que recibe los eventos de analítica de la inscripción. Ver [Integraciones](integraciones.md#colas) | [EnrollmentAnalyticsEventAdapter.java · 68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L68), [EnrollmentAnalyticsEventAdapter.java · 101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L101) |
