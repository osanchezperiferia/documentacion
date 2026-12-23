---
title: Organización del código
summary: Cómo está ordenado el código de OTP Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de OTP Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de OTP Management
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    FAC["Factories de llamadas"]
    EXC["Manejadores de excepciones"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    PRT["Puertos (interfaces)"]
    ERR["Excepciones"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    TAB["Tablas y cuerpos de ATH"]
    CFG["Propiedades y configuración"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| FAC
  HDL -->|"3. Usa"| SVC
  HDL -->|"4. Usa"| PRT
  SVC -->|"5. Usa"| PRT
  SVC -->|"6. Lanza"| ERR
  EXC -->|"7. Convierte"| ERR
  ADP -->|"8. Implementa"| PRT
  ADP -->|"9. Usa"| TAB
  FAC -.->|"10. Desviación"| CFG
  HDL -.->|"11. Desviación"| CFG
  SVC -.->|"12. Desviación"| CFG
  SVC -.->|"13. Desviación"| TAB
  PRT -.->|"14. Desviación"| TAB
```

**Paso a paso del diagrama**

1. Cada controlador solo recibe la petición y le pasa los datos a su handler. [OtpDaleController.java · 89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L89), [OtpDalePublicController.java · 95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L95)
2. Los handlers usan las factories para armar las cabeceras y el body de ATH. [OtpDaleCreateHandler.java · 68-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L68-L70), [OtpDaleValidateHandler.java · 51-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L51-L53)
3. Los handlers llaman a los servicios del dominio. [OtpDaleCreateHandler.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L66-L72), [OtpDaleValidateHandler.java · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L58)
4. Los handlers descifran los datos por el puerto `RSADecryption`. [OtpDaleCreateHandler.java · 87-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L87-L98), [OtpDaleValidateHandler.java · 76-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L76-L80)
5. Los servicios piden lo de afuera por puertos. [OtpDaleCreateService.java · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L34-L37), [OtpDaleValidateService.java · 48-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L48-L53)
6. Cuando hay un bloqueo o un código equivocado, lanzan una excepción del dominio. [OtpDaleValidateService.java · 84-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L84-L91)
7. Los manejadores convierten esas excepciones en respuestas. [OtpDaleExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleExceptionHandler.java#L26-L35), [OtpDaleTimeRemainingExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleTimeRemainingExceptionHandler.java#L28-L38)
8. Un adaptador de infraestructura implementa cada puerto: la dependencia apunta hacia el dominio. [OtpAthCreateConsumerHttp.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L32), [OtpCreateDynamodbRepository.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L34), [AthTokenManager.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L16)
9. Los adaptadores usan las clases de las tablas y de los cuerpos de ATH. [OtpCreateDynamodbRepository.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L37-L38), [OtpAthCreateConsumerHttp.java · 50-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L50-L60)
10. La factory de cabeceras lee `OtpParameterStore`, que está en infraestructura. Ver [Desviaciones del estilo](desviaciones.md). [OtpHeadersFactory.java · 6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L6)
11. Los dos handlers también leen `OtpParameterStore`. [OtpDaleCreateHandler.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L27), [OtpDaleValidateHandler.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L20)
12. Tres servicios del dominio leen `OtpParameterStore`. [OtpDaleCreateService.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L19), [OtpDaleValidateGenerationService.java · 15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L15), [OtpDaleValidateService.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L25)
13. Los servicios del dominio trabajan con las clases de las tablas y con los cuerpos de ATH. [OtpDaleCreateService.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L18-L21), [OtpDaleValidateService.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L26-L29)
14. Siete puertos reciben o devuelven clases de infraestructura. [OtpAthCreateConsumer.java · 4-5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/port/consumer/OtpAthCreateConsumer.java#L4-L5), [OtpCreateRepository.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/port/repository/OtpCreateRepository.java#L11)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Generar OTP](../api/otp-privado/generar-otp.md), el endpoint que usa más piezas.

```mermaid
flowchart TD
  accTitle: Capas del código de OTP Management
  accDescr: El recorrido de una generación de código desde los filtros hasta los sistemas externos y los manejadores de excepciones
  CLI["Cliente de la API"]
  FIL["Filtros"]
  CTL["Controlador"]
  HDL["Handler"]
  CIF["Descifrado RSA"]
  EXCL["Servicio de exclusión"]
  BLQ["Servicio de bloqueo por fallos"]
  FAC["Factories de llamadas"]
  SVC["Servicio de generación"]
  REG["Servicio de registro"]
  ADP["Adaptadores"]
  EXT["Externos: DynamoDB, ATH<br/>y servicio de token"]
  EXC["Manejadores de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Deja pasar"| CTL
  CTL -->|"3. Pasa los datos"| HDL
  HDL -->|"4. Descifra"| CIF
  HDL -->|"5. Revisa la lista"| EXCL
  HDL -->|"6. Revisa los fallos"| BLQ
  HDL -->|"7. Arma la llamada"| FAC
  HDL -->|"8. Pide el código"| SVC
  HDL -->|"9. Registra el código"| REG
  BLQ -->|"10. Por un puerto"| ADP
  FAC -->|"11. Por un puerto"| ADP
  SVC -->|"12. Por un puerto"| ADP
  REG -->|"13. Por un puerto"| ADP
  ADP -->|"14. Lee, escribe o llama"| EXT
  HDL -.->|"15. Sale un error"| EXC
  EXC -.->|"16. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa por dos filtros: el de sesión, de la librería de cifrado, y `TraceIdFilter`. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). [TraceIdFilter.java · 14-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L29)
2. Si `idtoken` se descifra, o no llega, la petición sigue al controlador.
3. El controlador toma la cabecera y el body y se los pasa al handler. [OtpDaleController.java · 71-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L71-L89)
4. El handler descifra el documento, el celular y los destinatarios. [OtpDaleCreateHandler.java · 87-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L87-L98)
5. Si la persona está en la lista de exclusión, no hace nada más. [OtpDaleCreateHandler.java · 59-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L59-L60), [OtpExclusionValidationService.java · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpExclusionValidationService.java#L26-L28)
6. Revisa si la persona está bloqueada por códigos equivocados. [OtpDaleCreateHandler.java · 66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L66)
7. Arma las cabeceras y el body de ATH. [OtpDaleCreateHandler.java · 68-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L68-L70)
8. Pide el código al servicio, que antes revisa cuántos lleva pedidos. [OtpDaleCreateHandler.java · 72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L72), [OtpDaleCreateService.java · 45-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L45-L67)
9. Guarda el registro del código. [OtpDaleCreateHandler.java · 76-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L76-L82)
10. Los fallos se leen por `OtpDaleValidateDao`. [OtpDaleValidateGenerationService.java · 39-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L39-L40)
11. El token de acceso se pide por `TokenManager`. [OtpHeadersFactory.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L38)
12. Los códigos pedidos se leen por `OtpCreateRepository` y el código se pide por `OtpAthCreateConsumer`. [OtpDaleCreateService.java · 47-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L47-L57)
13. El registro se guarda por `OtpValidateRepository`. [ValidationOtpService.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/enhanced/ValidationOtpService.java#L29-L31)
14. Los adaptadores usan el cliente de DynamoDB, el cliente HTTP de ATH y la librería del token. [OtpCreateDynamodbRepository.java · 163-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L163-L174), [OtpAthCreateConsumerHttp.java · 50-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L50-L60), [AthTokenManager.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L20-L25)
15. Si algo falla, una excepción sube hasta Micronaut. [OtpDaleCreateService.java · 68-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L68-L71)
16. El manejador de esa excepción arma la respuesta; las que no tienen uno propio salen como HTTP 500. [OtpDaleExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleExceptionHandler.java#L26-L35), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken` antes del controlador (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Filtro de traza | Infraestructura | `infraestructure/configuration/events` | Toma o crea el identificador de cada petición |
| Controladores | Entrada | `infraestructure/entry/points/controller` | Reciben la petición HTTP y se la pasan al handler |
| Handlers | Aplicación | `application/handler` | Uno para generar y otro para validar: descifran la entrada y ordenan los pasos |
| Factories | Aplicación | `application/factory` | Arman las cabeceras y el body de ATH |
| Clases de petición | Aplicación | `application/data` | Los cuerpos JSON que recibe la API |
| Manejadores de excepciones | Aplicación (traducen a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `application/handler/exception` | Convierten cada excepción en su respuesta de error |
| Servicios de dominio | Dominio | `domain/service` | Revisan la exclusión y los bloqueos, cuentan los intentos y deciden el resultado |
| Puertos | Dominio | `domain/port` | Interfaces con las que el dominio habla con lo de afuera |
| Adaptadores | Infraestructura | `infraestructure/adapter` | Implementan los puertos de ATH, DynamoDB, el token y el cifrado |
| Clases de respuesta | Infraestructura | `infraestructure/adapter/dto` | Los cuerpos JSON que responde la API |
| Configuración | Infraestructura | `infraestructure/configuration`, `infraestructure/adapter/parameter` | Las propiedades, los clientes de AWS, el cliente HTTP, el certificado y el tiempo de espera |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
