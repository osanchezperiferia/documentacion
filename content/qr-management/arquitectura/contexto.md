---
title: Contexto (C4, nivel 1)
summary: Quién usa QR Management y con qué sistemas externos habla.
---
# Contexto (C4, nivel 1)

Quién usa QR Management y con qué sistemas externos habla, y por qué medio. Para qué sirve cada sistema y qué propiedad lo configura está en [Integraciones](integraciones.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Contexto de QR Management
  accDescr: Quién llama a QR Management y con qué sistemas externos habla
  CLI["Cliente de la API"]
  PRD["Quien deja mensajes<br/>en las colas"]
  QR(["QR Management"])
  subgraph ATH["Nombrados ATH en el código"]
    ATHU["Consulta de usuario"]
    ATHF["QR físico"]
    ATHD["Devoluciones"]
  end
  subgraph POR["Servicios del portal"]
    PRO["Productos"]
    SEL["Selección de cuenta"]
  end
  SUC["Registro de sucursales"]
  RIE["Core Rieles"]
  COM["Core Comercios"]
  POB["Poblamiento"]
  LLA["Servicio de llaves"]
  CUE["Servicio de cuentas"]
  REG["Registro del QR"]
  PAG["Cuenta de pago"]
  APS["AppSync"]
  QGEN["Cola de generación del QR"]
  QNOT["Cola de notificaciones"]
  LOG["Log de eventos de error"]
  CLI -->|"1. HTTP/JSON"| QR
  PRD -->|"2. SQS"| QR
  QR -->|"3. HTTP"| SUC
  QR -->|"4. HTTP"| RIE
  QR -->|"5. HTTP"| COM
  QR -->|"6. HTTP"| POB
  QR -->|"7. HTTP"| LLA
  QR -->|"8. HTTP"| CUE
  QR -->|"9. HTTP con certificado"| ATHU
  QR -->|"10. HTTP"| ATHF
  QR -->|"11. HTTP"| REG
  QR -->|"12. HTTP"| PRO
  QR -->|"13. HTTP"| PAG
  QR -->|"14. HTTP"| SEL
  QR -->|"15. HTTP"| ATHD
  QR -->|"16. GraphQL sobre HTTP"| APS
  QR -->|"17. SQS"| QGEN
  QR -->|"18. SQS"| QNOT
  QR -->|"19. Librería interna"| LOG
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 17 endpoints por HTTP con JSON. Ver [API](../api/index.md). [TraceIdFilter.java · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L16), [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)
2. Alguien deja mensajes en la cola de inscripción y en la de devoluciones, y el servicio los lee. Ver [Procesos asíncronos](../procesos/index.md). [QrEnrollListener.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42), [GiveBackQrListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38)
3. Registra una sucursal y recibe su `merchantId`. [RegisterBranchConsumerHttp.java · 69-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L69-L70)
4. Valida el comercio en Core Rieles. [ValidateMerchantConsumerHttp.java · 77-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L77-L79)
5. Valida el comercio en Core Comercios. [ValidateQrHttp.java · 99-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L99-L100)
6. En la misma validación lanza el poblamiento. [ValidateQrHttp.java · 181-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L181-L185)
7. Consulta y registra llaves del comercio. [RequestKeysConsumerHttp.java · 54-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L54-L55), [GenerateKeysConsumerHttp.java · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L54)
8. Busca la cuenta bancaria del comercio. [AccountCommerceConsumerHttp.java · 59-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L59-L60)
9. Consulta los datos de una persona en ATH, con un token y un cliente HTTP con certificado que da la librería interna de ATH. [AthClientAvalQrConsumerHttp.java · 137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L137), [AthTokenManager.java · 29-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L29-L46)
10. Registra el QR físico de un comercio. [AthRegisterQrPhysicalConsumerHttp.java · 110-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L110-L111)
11. Registra el QR en la inscripción. [RegisterQrConsumerHttp.java · 76-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L76-L78)
12. Registra el producto en la inscripción, si llega un token de acceso. [ProductManagementRegisterProductConsumerHttp.java · 99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/ProductManagementRegisterProductConsumerHttp.java#L99)
13. Busca la cuenta de pago en la inscripción. [PaymentAccountConsumerHttp.java · 66-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/payment/account/PaymentAccountConsumerHttp.java#L66-L70)
14. Pide la cuenta de pago en la devolución. [AccountSelectionConsumerHttp.java · 71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L71)
15. Envía la devolución. [AthGiveBackQrConsumerHttp.java · 109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthGiveBackQrConsumerHttp.java#L109)
16. Publica el estado de la inscripción y de la devolución con una mutación GraphQL a AppSync. [SubQrGenerateStatusConsumerHttp.java · 56-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L56-L61), [SubQrGiveBackStatusConsumerHttp.java · 56-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGiveBackStatusConsumerHttp.java#L56-L61)
17. Deja en cola la generación del QR. [GenerateQRMSCPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L22-L23)
18. Deja en cola los correos. [NotificationProducerPort.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L21), [JmsNotificationProducer.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/JmsNotificationProducer.java#L27)
19. Si la inscripción de un comercio de carga masiva falla, registra el error con la librería interna de log de eventos de error. [RegisterQrHandler.java · 303-313](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L303-L313), [ErrorEventLogManager.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L27)

> **Por validar.** Quién es el cliente de la API. El código no lo dice: solo que acepta CORS y que toma el `traceId` de `x-amzn-requestid` o de `X-Request-ID`. [application.yml · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L4-L6), [TraceIdFilter.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L23-L24) Lo sabría el equipo dueño de QR Management.

> **Por validar.** Quién deja los mensajes en las colas de inscripción y de devoluciones, y quién lee las colas de generación del QR y de notificaciones. El código del servicio no lo dice. Lo sabría el equipo dueño de QR Management.

> **Por validar.** Que los tres servicios del grupo "Nombrados ATH en el código" sean de ATH. Solo la consulta de usuario lo dice en su página; los clientes del QR físico y de las devoluciones lo llevan en el nombre de su clase (`AthRegisterQrPhysicalConsumerHttp` y `AthGiveBackQrConsumerHttp`). Lo sabría el equipo dueño de QR Management.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| QR Management | El microservicio: una sola aplicación Micronaut con la API HTTP y los listeners de colas. Ver [Contenedores](contenedores.md) | [Application.java · 31-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L31-L35) |
| Cliente de la API | Quien llama a los endpoints. Ver el aviso de arriba | [TraceIdFilter.java · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L16) |
| Quien deja mensajes en las colas | Quien escribe en las colas de inscripción y de devoluciones. Ver el aviso de arriba | [QrEnrollListener.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42), [GiveBackQrListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38) |
| Registro de sucursales | Registra la sucursal y le asigna el `merchantId` | [RegisterBranchConsumerHttp.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L33) |
| Core Rieles | Valida el comercio | [ValidateMerchantConsumerHttp.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L30) |
| Core Comercios | Dice si el comercio existe y si ya está registrado | [ValidateQrHttp.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L41) |
| Poblamiento | Lo llama la validación en Core Comercios, en paralelo | [ValidateQrHttp.java · 181-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L181-L185) |
| Servicio de llaves | Da el `MerchantID` de un comercio y registra llaves con su cuenta | [RequestKeysConsumerHttp.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L27), [GenerateKeysConsumerHttp.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L29) |
| Servicio de cuentas | Da la cuenta bancaria del comercio | [AccountCommerceConsumerHttp.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L32) |
| Consulta de usuario (ATH) | Da los datos de una persona por su banco y su documento | [AthClientAvalQrConsumerHttp.java · 137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L137) |
| QR físico | Registra el QR físico de un comercio | [AthRegisterQrPhysicalConsumerHttp.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L39) |
| Registro del QR | Registra el QR de un comercio en la inscripción | [RegisterQrConsumerHttp.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L42) |
| Productos | Registra el producto del comercio en la inscripción. Está en el paquete `consumer/portal` | [ProductManagementRegisterProductConsumerHttp.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/ProductManagementRegisterProductConsumerHttp.java#L39) |
| Cuenta de pago | Da la cuenta de pago del comercio en la inscripción | [PaymentAccountConsumerHttp.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/payment/account/PaymentAccountConsumerHttp.java#L29) |
| Selección de cuenta | Da la cuenta de pago en la devolución. Está en el paquete `consumer/portal` | [AccountSelectionConsumerHttp.java · 48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L48) |
| Devoluciones | Recibe la devolución | [AthGiveBackQrConsumerHttp.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthGiveBackQrConsumerHttp.java#L42) |
| AppSync | Recibe el estado de cada paso de la inscripción y de la devolución | [SubQrGenerateStatusConsumerHttp.java · 46-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L46-L47), [SubQrGiveBackStatusConsumerHttp.java · 46-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGiveBackStatusConsumerHttp.java#L46-L47) |
| Cola de generación del QR | Cola de SQS donde deja la generación del QR | [GenerateQRMSCPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L18-L23) |
| Cola de notificaciones | Cola de SQS donde deja los correos | [NotificationProducerPort.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L18-L21) |
| Log de eventos de error | Librería interna que recibe los errores de la inscripción de carga masiva, en la ruta de `commons.path-error-event-logs` | [ErrorEventLogManager.java · 27-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L27-L28) |

> **Por validar.** Dónde deja la librería de log de eventos de error lo que recibe. El código del servicio solo le pasa el evento y la propiedad `commons.path-error-event-logs`. Lo sabría el equipo dueño de la librería.
