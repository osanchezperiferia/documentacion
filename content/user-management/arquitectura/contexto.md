---
title: Con quién se comunica
summary: Qué recibe User Management, con qué servicios habla y en qué colas escribe.
---
# Con quién se comunica

Esta página muestra a User Management como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo de User Management deja de funcionar.

Vista de contexto, C4 nivel 1. Cada llamada y su propiedad está en [Integraciones](integraciones.md). La tabla, Redis, los certificados y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica User Management
  accDescr: Por dónde recibe trabajo User Management, con qué servicios habla y en qué colas escribe
  CLI["Cliente de la API"]
  UM(["User Management"])
  SDS["Servicio de registro en SDS"]
  COG["Servicio de registro en Cognito"]
  COM["Servicio de comercios"]
  ATH["Servicio de personas naturales<br/>de ATH"]
  GOU["Servicio de personas jurídicas<br/>de GOU"]
  UBI["Servicio de ubicación"]
  COL["Colas de salida<br/>creación de comercio<br/>y notificaciones"]
  CLI -->|"1. HTTP/JSON"| UM
  UM -->|"2. HTTP"| SDS
  UM -->|"3. HTTP"| COG
  UM -->|"4. HTTP"| COM
  UM -->|"5. HTTP con token y certificado"| ATH
  UM -->|"6. HTTP con token y certificado"| GOU
  UM -->|"7. HTTP"| UBI
  UM -->|"8. SQS"| COL
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 12 endpoints por HTTP con JSON. Ver [API](../api/index.md). [SignUpController.java · 16-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L16-L19), [AliasController.java · 14-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L14-L17), [UserInformationController.java · 15-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L15-L16)
2. Los dos registros crean primero al usuario en SDS. [SignUpService.java · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L23)
3. Si SDS lo creó, lo crean también en Cognito, a través de otro servicio. [SignUpService.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L31)
4. El registro del administrador guarda el comercio y recibe su id. [SignUpLegalHandler.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L31)
5. La consulta de persona natural pide los datos a ATH. [NaturalPersonConsumerHttp.java · 49-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L49-L53)
6. La consulta de persona jurídica pide los datos a GOU. [LegalPersonConsumerHttp.java · 47-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L47-L51)
7. Con esos datos, pide el nombre de la ciudad y del departamento de la primera dirección. [LegalPersonService.java · 46-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/LegalPersonService.java#L46-L54)
8. Los dos registros dejan en una cola un mensaje para enviar el correo con el alias y la contraseña inicial. El del administrador deja antes, en otra cola, los datos del comercio. [SignUpLegalHandler.java · 36-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L36-L38), [GenerateCommercePort.java · 13-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/GenerateCommercePort.java#L13-L14), [UnifiedSignUpOrchestrator.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L60-L61), [NotificationProducerPort.java · 21-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L21-L22)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| User Management | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 5-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L5-L8) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [TraceIdFilter.java · 14-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L15) |
| Servicio de registro en SDS | Crea al usuario en SDS y dice si pudo | [SDSSignUpApi.java · 9-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L9-L13) |
| Servicio de registro en Cognito | Crea al usuario en Cognito | [CognitoSignUpApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CognitoSignUpApi.java#L8-L12) |
| Servicio de comercios | Guarda el comercio y responde su id | [CommerceRegisterApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CommerceRegisterApi.java#L8-L12) |
| Servicio de personas naturales de ATH | Da los datos de una persona por banco y documento | [Parameters.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L32-L33) |
| Servicio de personas jurídicas de GOU | Da los datos de una empresa por banco y documento | [Parameters.java · 35-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L35-L36) |
| Servicio de ubicación | Da el nombre de la ciudad y del departamento de un código de ciudad | [QueryLocationApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/QueryLocationApi.java#L8-L12) |
| Colas de salida | La cola SQS de creación de comercio, que recibe los datos del comercio registrado, y la de notificaciones, que recibe el correo de bienvenida. Ver [Integraciones](integraciones.md#colas) | [GenerateCommercePort.java · 10-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/GenerateCommercePort.java#L10-L14), [application.yml · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L21), [NotificationProducerPort.java · 18-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L18-L22), [application.yml · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L22) |
