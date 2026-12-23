---
title: Piezas del servicio
summary: Las piezas que forman Legal Matter, dónde guarda sus datos y de dónde saca su configuración.
---
# Piezas del servicio

Esta página abre la caja de Legal Matter y muestra sus piezas: lo que atiende las peticiones, las tablas donde guarda, la cola en la que escribe y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada aceptación.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Legal Matter
  accDescr: La API HTTP, sus dos tablas, la cola de analítica y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Legal Matter · una aplicación Micronaut"]
    API["API HTTP"]
  end
  subgraph DDB["DynamoDB"]
    TPOR[("Tabla de términos<br/>del portal")]
    TQR[("Tabla de términos<br/>del QR")]
  end
  QANA["Cola de analítica<br/>(SQS)"]
  PST["Parameter Store"]
  CLI -->|"1. HTTP/JSON"| API
  API -->|"2. Escribe"| TPOR
  API -->|"3. Escribe"| TQR
  API -->|"4. SQS"| QANA
  APP -->|"5. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa antes por el [filtro de sesión](../api/index.md#filtro-de-sesión) de la librería de cifrado. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
2. Los dos endpoints del portal guardan una fila en la tabla de términos del portal. [PortalTermsDynamoRepository.java · 79-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L79-L82)
3. Aceptar términos del QR guarda una fila en la tabla de términos del QR. [QrTermsDynamoRepository.java · 44-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/QrTermsDynamoRepository.java#L44-L46)
4. Los dos endpoints del portal dejan un evento en la cola de analítica. [AnalyticEventAcceptTermsLibrary.java · 58-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L58-L91), [AnalyticEventAcceptTermsLibrary.java · 93-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L93-L125)
5. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/bootstrap.yml#L7-L14)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Legal Matter | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L27-L34), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L8) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Dos controladores con los 3 endpoints. Ver [API](../api/index.md) | [PortalTermsController.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L31), [QrTermsController.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L28), [build.gradle · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L26) |
| Tabla de términos del portal | DynamoDB | Una fila por aceptación de los términos del portal. Ver [Datos](datos.md) | [PortalTermsDynamoRepository.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L34) |
| Tabla de términos del QR | DynamoDB | Una fila por aceptación de los términos del QR. Ver [Datos](datos.md) | [QrTermsDynamoRepository.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/QrTermsDynamoRepository.java#L24) |
| Cliente de DynamoDB | AWS SDK v2, cliente mejorado | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [Config.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/configuration/aws/dynamodb/Config.java#L28-L38), [build.gradle · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L52) |
| Cola de analítica | SQS | Donde quedan los eventos de analítica. Propiedad `aws.sqs.analytic-queue`, con un valor por defecto en la librería | `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar` |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [SqsConfiguration.java · 28-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/configuration/aws/queue/SqsConfiguration.java#L28-L34) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como la versión de los términos y las llaves de cifrado | [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/bootstrap.yml#L7-L14), [build.gradle · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L47) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 4-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/bootstrap.yml#L4-L14)
