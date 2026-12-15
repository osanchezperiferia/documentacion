---
title: Organización del código
summary: Cómo se dividen las capas del código y cómo una petición o mensaje recorre el servicio.
---
# Organización del código

Esta página explica cómo se reparte el código para que una petición o mensaje llegue a las reglas del servicio y después a sus conexiones externas. Ayuda a un desarrollador nuevo a localizar dónde cambiar cada parte.

Vista de componentes, C4 nivel 3.

## Estructura hexagonal

```mermaid
flowchart LR
  accTitle: Estructura hexagonal de QR Management MSC
  subgraph E[Entrada]
    C["Controladores"]
    L["Listener SQS"]
  end
  subgraph A[Aplicación]
    H["Handlers"]
    F["Factories"]
  end
  subgraph D[Dominio]
    S["Servicios"]
    P["Puertos"]
  end
  subgraph I[Infraestructura]
    AD["Adaptadores"]
    CF["Configuración"]
  end
  C --> H
  L --> H
  H --> F
  H --> S
  S --> P
  AD --> P
  CF --> AD
  S -."depende de tabla".-> I
```

**Paso a paso del diagrama**

1. Los controladores y el listener reciben trabajo. [GenerationQrController.java · 29-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L29-L70), [QrGenerationListener.java · 45-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45-L76)
2. Los handlers coordinan los casos de uso y usan factories para armar modelos. [GenerateQrCodeHandler.java · 18-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L18-L40)
3. Los servicios de dominio llaman a puertos. [QrGenerationService.java · 19-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrGenerationService.java#L19-L34)
4. Los adaptadores implementan los puertos para HTTP, AWS y Redis. [AthQrGenerationConsumer.java · 40-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L40-L48)
5. `QrTraceGenerationService` importa una clase de infraestructura. Ver [Desviaciones del estilo](desviaciones.md). [QrTraceGenerationService.java · 11-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L11-L14)

## Cómo recorre una petición el código

```mermaid
flowchart TD
  accTitle: Recorrido de una petición en QR Management MSC
  A["HTTP o SQS"] --> B["Filtro de traceId"]
  B --> C["Controlador o listener"]
  C --> D["Handler"]
  D --> E["Factory"]
  E --> F["Servicio de dominio"]
  F --> G["Puerto"]
  G --> H["Adaptador"]
  H --> I["AWS o HTTP externo"]
  D --> J["Manejador de excepciones"]
```

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada | `infraestructure.configuration.events` | Genera o conserva el `traceId` de HTTP |
| Controlador y listener | Entrada | `infraestructure.entry.points`, `infraestructure.adapter.queue` | Reciben HTTP o SQS |
| Handler y factory | Aplicación | `application.handler`, `application.factory` | Coordinan el caso de uso y arman modelos |
| Servicio y puerto | Dominio | `domain.service`, `domain.port` | Expresan reglas y contratos |
| Adaptador | Infraestructura | `infraestructure.adapter` | Ejecuta HTTP, DynamoDB, Redis, S3 o SQS |
| Excepciones | Aplicación | `application.handler.exception` | Convierte excepciones conocidas en respuestas HTTP |

[TraceIdFilter.java · 14-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L14-L29), [GeneralExceptionHandler.java · 19-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L19-L30)
