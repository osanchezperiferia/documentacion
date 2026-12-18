---
title: Organización del código
summary: Cómo está ordenado el código de Deposit Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Deposit Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Deposit Management
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    VAL["Validación del body"]
    DAT["Clases de petición y respuesta"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    MOD["Modelos, mappers y validaciones"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Proveedores y cliente HTTP"]
    IDT["Cuerpo de las llamadas a DALE"]
    CFG["Propiedades y configuración"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| VAL
  HDL -->|"3. Usa el puerto de entrada"| PRT
  SVC -->|"4. Implementa y usa"| PRT
  SVC -->|"5. Usa"| MOD
  ADP -->|"6. Implementa"| PRT
  ADP -->|"7. Usa"| PRV
  SVC -.->|"8. Desviación"| DAT
  SVC -.->|"9. Desviación"| IDT
  SVC -.->|"10. Desviación"| ADP
  SVC -.->|"11. Desviación"| CFG
```

**Paso a paso del diagrama**

1. Cada controlador solo recibe la petición y se la pasa a su handler. [CustomerController.java · 74-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L74-L78), [EnrollmentController.java · 100-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L100-L110)
2. El handler de la inscripción valida el body y el proceso de los intentos con `EnrollmentValidate`. [EnrollmentHandler.java · 34-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L34-L48)
3. Los tres handlers llaman al servicio por un puerto de entrada, una interfaz del dominio. [EnrollmentHandler.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L26), [IfRegisteredHandler.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/IfRegisteredHandler.java#L26), [UserInfoHandler.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/UserInfoHandler.java#L25)
4. Los servicios implementan los puertos de entrada y piden Redis, DALE y la cola por puertos de salida. [EnrollmentService.java · 54-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L54-L62), [UserInfoService.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L31-L35), [IfRegisteredService.java · 32-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L32-L37)
5. Los servicios arman los datos de DALE con el mapper del dominio, que los valida con `ArgumentValidator`. [CustomerMapper.java · 22-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/mapper/CustomerMapper.java#L22-L56), [Customer.java · 90-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/Customer.java#L90-L118)
6. Un adaptador de infraestructura implementa cada puerto de salida: la dependencia apunta hacia el dominio. [UserCacheAdapter.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/portal/UserCacheAdapter.java#L18), [EnrollmentIntegrationHttpAdapter.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L24), [EnrollmentAnalyticsEventAdapter.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L26-L27)
7. Los adaptadores le pasan el trabajo a un proveedor, que usa el cliente HTTP de DALE o la librería. [EnrollmentNaturalPersonIntegrationImpl.java · 29-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/EnrollmentNaturalPersonIntegrationImpl.java#L29-L43), [UserCacheImpl.java · 31-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L31-L42)
8. Los puertos y los servicios usan las clases de petición y respuesta de `application/data`. Ver [Desviaciones del estilo](desviaciones.md). [EnrollmentServicePort.java · 11-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/port/api/EnrollmentServicePort.java#L11-L14)
9. El servicio de inscripción y el puerto de salida usan `EnrollmentModel` y `Customer`, el cuerpo de las llamadas a DALE, que está en `infrastructure/data`. [EnrollmentIntegrationPort.java · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/port/spi/EnrollmentIntegrationPort.java#L13), [CustomerMapper.java · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/mapper/CustomerMapper.java#L14)
10. El servicio de ciudades usa la clase `LocationIntegrationHttpAdapter`, no su puerto. [LocationService.java · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/LocationService.java#L14), [LocationService.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/LocationService.java#L27-L31)
11. Dos servicios leen sus propiedades de clases de `infrastructure/configuration`. [EnrollmentService.java · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L39), [IfRegisteredService.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L25)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Inscribir persona natural](../api/inscripcion/inscribir-persona-natural.md), el endpoint que usa más piezas.

```mermaid
flowchart TD
  accTitle: Capas del código de Deposit Management
  accDescr: El recorrido de una inscripción desde el filtro hasta los sistemas externos y los manejadores de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler y validación"]
  SVC["Servicio de inscripción"]
  CAC["Caché del usuario y del comercio"]
  INT["Intentos y ciudad"]
  ADP["Adaptador de DALE"]
  PRV["Cliente HTTP de DALE"]
  EXT["DALE"]
  ANA["Servicio de analítica"]
  COLA["Cola de analítica"]
  EXC["Manejadores de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Con el usuario del token"| CTL
  CTL -->|"3. Pasa los datos"| HDL
  HDL -->|"4. Body validado"| SVC
  SVC -->|"5. Lee"| CAC
  SVC -->|"6. Revisa el bloqueo y busca la ciudad"| INT
  SVC -->|"7. Llama"| ADP
  ADP -->|"8. Llama"| PRV
  PRV -->|"9. HTTP"| EXT
  SVC -->|"10. Evento"| ANA
  ANA -->|"11. Envía"| COLA
  HDL -.->|"12. Lanza un error"| EXC
  EXC -.->|"13. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
2. El filtro descifra `idtoken` y deja en la petición el usuario y el comercio del token.
3. El controlador recibe las cabeceras y el body y se los pasa al handler. [EnrollmentController.java · 100-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L100-L110)
4. El handler valida el body según el paso con `EnrollmentValidate` y llama al servicio. [EnrollmentHandler.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L34-L42), [EnrollmentValidate.java · 42-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L42-L102)
5. El servicio lee en Redis el usuario y el comercio. [EnrollmentService.java · 93-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L93-L114)
6. Revisa si la inscripción del comercio está bloqueada y busca la ciudad de DALE del comercio. [EnrollmentService.java · 116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L116), [EnrollmentService.java · 122-156](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L122-L156)
7. Llama a DALE por el puerto de salida de la inscripción. [EnrollmentService.java · 257-258](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L257-L258)
8. El adaptador pasa la llamada al proveedor, que usa el cliente HTTP. [EnrollmentIntegrationHttpAdapter.java · 41-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L41-L55), [EnrollmentNaturalPersonIntegrationImpl.java · 29-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/EnrollmentNaturalPersonIntegrationImpl.java#L29-L43)
9. El cliente hace la llamada a DALE, con el token de la librería. [DaleLowLevelClient.java · 47-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L47-L69)
10. Según el paso, el servicio pide al servicio de analítica que envíe un evento de éxito o de falla. [EnrollmentService.java · 266-272](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L266-L272), [EnrollmentService.java · 504-581](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L504-L581)
11. El servicio de analítica arma el evento y el adaptador lo envía a la cola por la librería. [AnalyticsService.java · 47-132](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L47-L132), [EnrollmentAnalyticsEventAdapter.java · 39-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L39-L102)
12. Si la validación del body falla o la inscripción está bloqueada, se lanza una excepción. [ArgumentValidator.java · 23-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L23-L67), [EnrollmentService.java · 478-502](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L478-L502)
13. Su manejador responde HTTP 200 con el `stateCode` de la excepción: `4100`, `4120` o `4124`. [RequiredValueExceptionHandler.java · 30-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L30-L40), [AttemptValidationExceptionHandler.java · 29-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AttemptValidationExceptionHandler.java#L29-L37), [TermsConditionDataTreatmentAcceptedExceptionHandler.java · 48-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/TermsConditionDataTreatmentAcceptedExceptionHandler.java#L48-L77)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken` y guarda el usuario y el comercio en la petición (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controladores | Entrada | `application/controller` | Reciben la petición HTTP y se la pasan al handler |
| Handlers | Aplicación | `application/handler` | Leen las cabeceras, validan la entrada y llaman al servicio |
| Validación | Aplicación | `application/validate` | Revisa los campos del body según el paso y el proceso de los intentos |
| Servicios de dominio | Dominio | `domain/service` | Ejecutan la inscripción, cuentan los intentos, consultan el usuario y la existencia, buscan la ciudad y preparan los eventos de analítica |
| Mapper y validaciones | Dominio | `domain/mapper`, `domain/validator` | Arman los datos de la persona para cada paso de DALE y revisan los valores obligatorios |
| Puertos | Dominio | `domain/port` | Interfaces con las que se entra al dominio y con las que el dominio habla con Redis, DALE y la cola |
| Manejadores de excepciones | Dominio (traducen a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `domain/exception/handler` | Convierten las excepciones de validación, de bloqueo y de términos en `4100`, `4120` y `4124` |
| Adaptadores | Infraestructura | `infrastructure/adapter` | Implementan los puertos de Redis, DALE y analítica |
| Proveedores | Infraestructura | `infrastructure/provider` | El cliente HTTP de DALE, el token de acceso y el acceso a las librerías de Redis |
| Cuerpo de DALE | Infraestructura | `infrastructure/data` | Las clases que se envían y se reciben en las llamadas de inscripción |
| Configuración | Infraestructura | `infrastructure/configuration` | Las propiedades de Parameter Store, el cliente HTTP, el certificado, el tiempo de espera, el cliente de SQS y el evento de log |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
