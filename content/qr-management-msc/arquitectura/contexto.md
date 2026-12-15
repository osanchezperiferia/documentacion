---
title: Con quién se comunica
summary: Qué recibe QR Management MSC y con qué servicios habla para generar el QR.
---
# Con quién se comunica

Esta página muestra a QR Management MSC como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo de QR Management MSC deja de funcionar.

Vista de contexto, C4 nivel 1. Cada llamada, cola y propiedad está en [Integraciones](integraciones.md). Las tablas, la caché, los buckets y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica QR Management MSC
  accDescr: Por dónde recibe trabajo QR Management MSC y con qué servicios habla
  CLI["Cliente de la API"]
  QIN["Cola de generación del QR"]
  MSC(["QR Management MSC"])
  GEN["Servicio de generación QR"]
  PRD["Servicio de productos"]
  APS["AppSync<br/>suscripción de estado"]
  QOUT["Cola de actualización<br/>del comercio"]
  CLI -->|"1. HTTP/JSON"| MSC
  QIN -->|"2. SQS"| MSC
  MSC -->|"3. HTTP/JSON"| GEN
  MSC -->|"4. HTTP/JSON"| PRD
  MSC -->|"5. GraphQL sobre HTTP"| APS
  MSC -->|"6. SQS"| QOUT
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 6 endpoints por HTTP. Ver [API](../api/index.md). [TraceIdFilter.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L14-L15), [GenerationQrController.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L29), [QrTentCardController.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/QrTentCardController.java#L26), [ReceiptsRevController.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/ReceiptsRevController.java#L26)
2. El servicio lee los mensajes de la cola de generación y genera el QR del comercio. Ver [Procesos asíncronos](../procesos/index.md). [QrGenerationListener.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45)
3. Pide el QR al servicio de generación, en la generación por cola y en [Generar QR](../api/generacion-qr/generar.md). [AthQrGenerationConsumer.java · 91-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L91-L98), [GenerateQrParams.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L11-L12)
4. Registra el producto QR del comercio cuando el mensaje trae los dos tokens. [QrGenerationHandler.java · 203-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L203-L214), [ProductManagementRegisterProductConsumerHttp.java · 96-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L96-L112)
5. Publica el estado de cada paso de la generación con una mutación GraphQL. [SubQrRegisterStatusConsumerHttp.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L55-L61)
6. Deja el QR generado en la cola de actualización del comercio. [QrCommerceUpdatePort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L22-L23)

Además, si falla la generación de un comercio de carga masiva, el servicio registra el error con la librería interna de log de eventos de error, y los endpoints de URL firmada usan el SDK de S3. Son piezas dentro del servicio o de AWS, no sistemas aparte: están en [Integraciones](integraciones.md#otros) y en [Piezas del servicio](contenedores.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| QR Management MSC | El microservicio: una sola aplicación Micronaut con la API HTTP y el listener de la cola. Ver [Piezas del servicio](contenedores.md) | [Application.java · 31-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L31-L35) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [TraceIdFilter.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L14-L15) |
| Cola de generación del QR | La cola que el servicio lee. Ver [Procesos asíncronos](../procesos/index.md) | [QrGenerationListener.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45) |
| Servicio de generación QR | Devuelve el contenido del QR de un comercio | [AthQrGenerationConsumer.java · 40-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L40-L59) |
| Servicio de productos | Registra el producto QR del comercio como activo | [ProductManagementRegisterProductConsumerHttp.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L41-L43) |
| AppSync | Recibe el estado de cada paso de la generación | [SubQrRegisterStatusConsumerHttp.java · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L37), [QrSubMutationParamStore.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L21-L28) |
| Cola de actualización del comercio | La cola en la que el servicio deja el QR generado. Ver [Integraciones](integraciones.md#colas) | [QrCommerceUpdatePort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L22-L23) |
