---
title: Organización del código
summary: Cómo está ordenado el código de Secure Transactions en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Secure Transactions: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Secure Transactions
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
    MOD["Modelos"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Proveedores"]
    CFG["Propiedades y configuración"]
  end
  LIB["RetryService<br/>(librería interna)"]
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| FAC
  HDL -->|"3. Usa"| SVC
  HDL -->|"4. Usa"| PRT
  SVC -->|"5. Implementa y usa"| PRT
  SVC -->|"6. Usa"| MOD
  EXC -->|"7. Convierte sus excepciones"| MOD
  ADP -->|"8. Implementa"| PRT
  ADP -->|"9. Usa"| PRV
  FAC -.->|"10. Desviación"| CFG
  HDL -.->|"11. Desviación"| CFG
  HDL -.->|"12. Desviación"| LIB
  SVC -.->|"13. Desviación"| LIB
```

**Paso a paso del diagrama**

1. Cada controlador solo recibe la petición y le pasa los datos a su handler. [SecureTransactionController.java · 98-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L98-L110), [OtpController.java · 29-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L29-L48)
2. Los handlers usan las factories para armar las cabeceras y el body de ATH. [GenerateOtpHandler.java · 63-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L63-L64), [GenerateLegalOtpHandler.java · 30-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L30-L31)
3. Los handlers con sesión llaman a los servicios del dominio. [GenerateOtpHandler.java · 39-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L39-L41), [AuthorizeOtpHandler.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L34-L36)
4. Los handlers sin sesión, el del reto y los de intentos usan puertos del dominio. [GenerateLegalOtpHandler.java · 23-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L23-L25), [GenerateChallengeHandler.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L37), [RetriesOtpHandler.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L23-L24)
5. Dos servicios implementan los puertos de entrada, y todos piden lo de afuera por puertos de salida. [GetAuthorizeRetriesService.java · 22-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L22-L25), [GenerateChallengeService.java · 25-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L25-L30), [GetUserDataService.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L24)
6. Los servicios trabajan con los modelos del dominio. [GenerateOtpService.java · 38-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L38-L48)
7. Los manejadores convierten las excepciones del dominio en respuestas. [OtpGenerationExceptionHandler.java · 24-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L24-L38)
8. Un adaptador de infraestructura implementa cada puerto de salida: la dependencia apunta hacia el dominio. [AthRiskConsumerHttp.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L29), [RetriesManager.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L26), [VolatileDataDynamodbDaoAdapter.java · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dao/VolatileDataDynamodbDaoAdapter.java#L23)
9. Los adaptadores del usuario y del reto le pasan el trabajo a un proveedor. [UserCacheAdapter.java · 21-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L21-L36), [ChallengeRiskIntegrationAdapter.java · 76-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L76-L79)
10. Las dos factories de cabeceras leen propiedades de `Parameters`, que está en infraestructura. Ver [Desviaciones del estilo](desviaciones.md). [GenerateOtpRequestHeadersFactory.java · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L14), [LegalRequestHeadersFactory.java · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L8)
11. Los dos handlers que validan códigos también leen `Parameters`. [AuthorizeOtpHandler.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L22), [ValidateLegalOtpHandler.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L12)
12. El handler que valida sin sesión guarda los intentos con la librería, sin puerto. [ValidateLegalOtpHandler.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L25)
13. El servicio de autorización hace lo mismo desde el dominio. [AuthorizeOtpService.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L35)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Generar OTP](../api/otp-con-sesion/generar-otp.md), el endpoint que usa más piezas.

```mermaid
flowchart TD
  accTitle: Capas del código de Secure Transactions
  accDescr: El recorrido de una generación de código desde el filtro hasta los sistemas externos y los manejadores de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler"]
  USR["Servicio de usuario"]
  FAC["Factories de llamadas"]
  SVC["Servicio de generación"]
  VOL["Servicio de datos volátiles"]
  ADP["Adaptadores"]
  EXT["Externos: Redis, DynamoDB,<br/>ATH y servicio de token"]
  EXC["Manejadores de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Deja pasar"| CTL
  CTL -->|"3. Pasa los datos"| HDL
  HDL -->|"4. Valida y busca al usuario"| USR
  HDL -->|"5. Arma la llamada"| FAC
  HDL -->|"6. Pide el código"| SVC
  HDL -->|"7. Guarda la transacción"| VOL
  USR -->|"8. Por un puerto"| ADP
  FAC -->|"9. Por un puerto"| ADP
  SVC -->|"10. Por un puerto"| ADP
  VOL -->|"11. Por un puerto"| ADP
  ADP -->|"12. Lee, escribe o llama"| EXT
  HDL -.->|"13. Lanza un error"| EXC
  EXC -.->|"14. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
2. Si `idtoken` se descifra, o no llega, la petición sigue al controlador.
3. El controlador toma las cabeceras y el body y se los pasa al handler. [SecureTransactionController.java · 98-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L98-L110)
4. El handler valida la entrada y pide el usuario. [GenerateOtpHandler.java · 55-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L55-L61)
5. Arma las cabeceras y el body de ATH. [GenerateOtpHandler.java · 63-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L63-L64)
6. Pide el código al servicio, que antes revisa si el comercio está bloqueado. [GenerateOtpHandler.java · 66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L66), [GenerateOtpService.java · 37-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L37-L53)
7. Guarda los datos de la transacción. [GenerateOtpHandler.java · 68-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L68-L72)
8. El usuario se pide por `UserCacheIntegrationPort`. [GetUserDataService.java · 24-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L24-L29)
9. El token de acceso se pide por `TokenManager`. [GenerateOtpRequestHeadersFactory.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L30), [GenerateOtpRequestHeadersFactory.java · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L54)
10. Los intentos se piden por `RetriesManagerPort` y el código, por `OtpGenerationRiskConsumer`. [GetAuthorizeRetriesService.java · 25-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L25-L29), [GenerateOtpService.java · 33-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L33-L34)
11. La transacción se guarda por `VolatileDataRepository`. [CreateVolatileDataService.java · 21-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/CreateVolatileDataService.java#L21-L25)
12. Los adaptadores usan las librerías internas para Redis, DynamoDB y el token, y un cliente HTTP para ATH. [AthRiskConsumerHttp.java · 44-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L44-L63), [RetriesManager.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L30-L42)
13. Si algo falla, una excepción sube hasta Micronaut. [GenerateOtpService.java · 62-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L62-L70), [GenerateOtpHandler.java · 85-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L85-L89)
14. El manejador de esa excepción responde HTTP 200 con su `stateCode`. [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38), [AuthorizeRetriesLockedExceptionHandler.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L34-L40)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken` antes del controlador (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controladores | Entrada | `infrastructure/entry/points/controller` | Reciben la petición HTTP y se la pasan al handler |
| Handlers | Aplicación | `application/handler` | Uno por endpoint: validan la entrada, ordenan los pasos y arman la respuesta |
| Factories | Aplicación | `application/factory` | Arman las cabeceras y el body de ATH, y la fila de la transacción |
| Validador | Aplicación | `application/validator` | Compara la cabecera `Application` con los valores permitidos |
| Clases de petición y respuesta | Aplicación y dominio | `application/data`, `domain/model/dto` | Los cuerpos JSON que recibe y responde la API |
| Manejadores de excepciones | Aplicación (traducen a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `application/exception` | Convierten cada excepción en su `stateCode` |
| Servicios de dominio | Dominio | `domain/service` | Revisan el bloqueo, piden el código o el reto y deciden el resultado |
| Puertos | Dominio | `domain/port` | Interfaces con las que se entra al dominio y con las que el dominio habla con lo de afuera |
| Adaptadores | Infraestructura | `infrastructure/adapter` | Implementan los puertos de ATH, Redis, DynamoDB, el token y SHA-256 |
| Proveedores | Infraestructura | `infrastructure/provider` | El acceso a la librería de Redis y la interfaz del cliente del reto |
| Configuración | Infraestructura | `infrastructure/configuration`, `infrastructure/adapter/parameter`, `infrastructure/parameterstore` | Las propiedades de Parameter Store, los clientes HTTP, los certificados y el tiempo de espera |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
