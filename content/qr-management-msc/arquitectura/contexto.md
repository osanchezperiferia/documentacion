---
title: Con quién se comunica
summary: Qué recibe QR Management MSC y con qué servicios habla para generar el QR y sus documentos.
---
# Con quién se comunica

Esta página muestra por dónde llega el trabajo y con qué sistemas se comunica el servicio. Ayuda a identificar las dependencias que intervienen cuando se genera un QR o se crea una URL temporal.

Vista de contexto, C4 nivel 1. El detalle de cada llamada y cola está en [Integraciones](integraciones.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica QR Management MSC
  C["Cliente de API"]
  Q["Cola de generación QR"]
  S(["QR Management MSC"])
  G["Servicio de generación QR"]
  P["Servicio de productos"]
  A["AppSync"]
  O["Cola de actualización de comercio"]
  C -->|"1. HTTP/JSON"| S
  Q -->|"2. SQS"| S
  S -->|"3. HTTP/JSON"| G
  S -->|"4. HTTP/JSON"| P
  S -->|"5. GraphQL sobre HTTP"| A
  S -->|"6. SQS"| O
```

**Paso a paso del diagrama**

1. La API recibe seis rutas HTTP. [GenerationQrController.java · 29-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L29-L70)
2. El listener lee la cola configurada y pasa el mensaje al handler. [QrGenerationListener.java · 45-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45-L76)
3. El servicio llama por HTTP para generar el QR. [AthQrGenerationConsumer.java · 48-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L48-L61)
4. Si hay tokens, registra el producto QR. [QrGenerationHandler.java · 202-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L202-L214)
5. Publica cada avance mediante una mutación. [SubQrRegisterStatusConsumerHttp.java · 48-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L48-L68)
6. Si recibió el QR, publica una actualización en la cola configurada. [QrGenerationHandler.java · 216-225](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L216-L225)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Cliente de API | Envía peticiones HTTP a los controladores | [GenerationQrController.java · 29-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L29-L70) |
| Cola de generación QR | Cola SQS que dispara el proceso asíncrono | [QrGenerationListener.java · 45-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45-L51) |
| Servicio de generación QR | Recibe el body y cabeceras armados por el servicio | [AthQrGenerationConsumer.java · 91-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L91-L114) |
| Servicio de productos | Recibe el estado del producto QR cuando llegan los tokens | [ProductManagementRegisterProductConsumerHttp.java · 50-115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L50-L115) |
| AppSync | Recibe el estado de generación mediante GraphQL | [SubQrRegisterStatusConsumerHttp.java · 85-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L85-L123) |
| Cola de actualización de comercio | Recibe el QR generado y datos de correlación | [QrCommerceUpdatePort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L18-L23) |
