---
title: Piezas del servicio
summary: Las piezas que forman Terms Conditions Data Treatment, dónde guarda, qué caché lee y en qué cola escribe.
---
# Piezas del servicio

Esta página abre la caja de Terms Conditions Data Treatment y muestra sus piezas: lo que atiende las peticiones, las tablas, la caché, la cola y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Terms Conditions Data Treatment
  accDescr: El filtro de sesión, la API HTTP, las dos tablas, la caché, la cola y Parameter Store
  CLI["Cliente de la API"]
  subgraph APP["Terms Conditions Data Treatment · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  TVER[("Tabla de versiones<br/>(DynamoDB)")]
  TCON[("Tabla de confirmaciones<br/>(DynamoDB)")]
  RED[("Caché del usuario<br/>(Redis)")]
  ANA[["Cola de analítica<br/>(SQS)"]]
  PST["Parameter Store<br/>configuración"]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Si no rechaza idtoken"| API
  API -->|"3. Lee la versión vigente"| TVER
  API -->|"4. Lee el perfil"| RED
  API -->|"5. Escribe la aceptación"| TCON
  API -->|"6. Escribe el evento"| ANA
  APP -->|"7. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de cifrado. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar`
2. Si el filtro puede leer `idtoken`, o si la cabecera falta, deja seguir la petición. Si no puede, responde él mismo un error. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
3. Los dos endpoints leen la versión vigente de un texto. [TermsConditionsPersistenceImpl.java · 39-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L39-L75)
4. Solo al guardar una confirmación, la API lee el perfil del usuario en Redis. [TermsConfirmationService.java · 82-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L82-L83), [UserCacheImpl.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L30-L38)
5. Guarda una fila por cada versión aceptada. [TermsConditionsPersistenceImpl.java · 77-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L77-L96)
6. Deja el evento en la cola, en otro hilo. [AnalyticsService.java · 51-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L51-L131)
7. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Terms Conditions Data Treatment | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L21-L26), [build.gradle · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L12-L14) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Dos controladores con un endpoint cada uno. Ver [API](../api/index.md) | [TermsConditionsDataTreatmentController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L32), [TermsConditionsDataTreatmentManagementController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L32) |
| Filtro de sesión | Librería `dale-portal-lib-encryption-utilities` | Filtro HTTP que Micronaut aplica a todas las rutas. Descifra `idtoken` y rechaza el que no se puede leer | [build.gradle · 79-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L79-L81), `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar` |
| Tabla de versiones | DynamoDB, con el AWS SDK v1 | Una fila por texto legal, con su versión vigente. Ver [Datos](datos.md#tabla-de-versiones) | [VersionTermDynamoEntity.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/VersionTermDynamoEntity.java#L24) |
| Tabla de confirmaciones | DynamoDB, con el AWS SDK v1 | Una fila por comercio y texto aceptado. Ver [Datos](datos.md#tabla-de-confirmaciones) | [ConfirmationTermsDynamoEntity.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ConfirmationTermsDynamoEntity.java#L25) |
| Caché del usuario | Redis, con Jedis dentro de la librería de Redis | El perfil del usuario del token. Ver [Datos](datos.md#caché-del-usuario) | [UserCacheImpl.java · 24-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L24-L37) |
| Cola de analítica | SQS, con Micronaut JMS dentro de la librería de analítica | Donde quedan los eventos. Ver [Integraciones](integraciones.md#colas) | [SqsClientFactory.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsClientFactory.java#L28-L38), [AnalyticsEventAcceptTermsAdapter.java · 29-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L29-L37) |
| Parameter Store | AWS Systems Manager, con Micronaut | De donde salen las propiedades que no están en el repositorio. Ver [Cómo se carga](../configuracion/index.md) | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L57) |
