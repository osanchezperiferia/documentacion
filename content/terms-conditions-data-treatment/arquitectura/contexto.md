---
title: Con quién se comunica
summary: Qué recibe Terms Conditions Data Treatment y con qué sistemas habla.
---
# Con quién se comunica

Esta página muestra a Terms Conditions Data Treatment como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si DynamoDB o Redis fallan, no se puede guardar una aceptación.

Vista de contexto, C4 nivel 1. Lo que hay dentro de la caja está en [Piezas del servicio](contenedores.md), y cada conexión, en [Integraciones](integraciones.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Terms Conditions Data Treatment
  accDescr: Por dónde recibe trabajo el servicio y con qué sistemas habla
  CLI["Cliente de la API"]
  TC(["Terms Conditions<br/>Data Treatment"])
  DDB["DynamoDB<br/>textos legales y confirmaciones"]
  RED["Redis<br/>perfil del usuario"]
  ANA["Cola de analítica<br/>evento de la aceptación"]
  CLI -->|"1. HTTP/JSON"| TC
  TC -->|"2. AWS SDK, lee y escribe"| DDB
  TC -->|"3. Jedis, lee"| RED
  TC -->|"4. SQS"| ANA
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los dos endpoints por HTTP. Ver [API](../api/index.md). [TermsConditionsDataTreatmentController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L32), [TermsConditionsDataTreatmentManagementController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L32)
2. Lee en DynamoDB la versión vigente de cada texto y guarda ahí las confirmaciones. [TermsConditionsPersistenceImpl.java · 39-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L39-L96)
3. Al guardar una confirmación, lee en Redis el perfil del usuario, por medio de una librería interna. [UserCacheImpl.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L30-L38)
4. Deja en la cola de analítica un evento con el resultado, por medio de otra librería interna. [AnalyticsEventAcceptTermsAdapter.java · 39-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L39-L89)

El servicio no lee colas y no llama por HTTP a otros sistemas.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Terms Conditions Data Treatment | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 15-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L26) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [TermsConditionsDataTreatmentController.java · 82-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L82-L89), [TermsConditionsDataTreatmentManagementController.java · 64-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L64-L70) |
| DynamoDB | Base de datos de AWS con las dos tablas del servicio. Ver [Datos](datos.md) | [DynamoDbConfig.java · 28-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/DynamoDbConfig.java#L28-L44) |
| Redis | Almacén en memoria del que se lee el perfil del usuario. Ver [Datos](datos.md#caché-del-usuario) | [UserCacheImpl.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L30-L38) |
| Cola de analítica | Cola SQS en la que la librería de analítica deja los eventos. Ver [Integraciones](integraciones.md#colas) | [AnalyticsEventAcceptTermsAdapter.java · 39-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L39-L89) |
