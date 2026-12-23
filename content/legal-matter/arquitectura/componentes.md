---
title: Organización del código
summary: Cómo está ordenado el código de Legal Matter en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Legal Matter: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Legal Matter
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    MAP["Mappers"]
    EXC["Excepciones"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicio de dominio"]
    VAL["Validador"]
    MOD["Modelos"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    CFG["Configuración"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| MAP
  MAP -->|"3. Crea"| MOD
  HDL -->|"4. Usa"| VAL
  HDL -->|"5. Usa"| PRT
  SVC -->|"6. Implementa y usa"| PRT
  ADP -->|"7. Implementa"| PRT
  HDL -.->|"8. Desviación"| CFG
  VAL -.->|"9. Desviación"| EXC
```

**Paso a paso del diagrama**

1. Los controladores escriben en el log lo que llega y le pasan el trabajo a un handler. [PortalTermsController.java · 89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L89), [QrTermsController.java · 80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L80)
2. El handler pide al mapper que convierta el body en un modelo. [PortalTermsHandler.java · 76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L76), [QrTermsHandler.java · 107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L107)
3. El mapper crea el modelo del dominio. El del portal valida los símbolos al crearse. [PortalTermsMapper.java · 23-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/PortalTermsMapper.java#L23-L40), [PortalTermsModel.java · 60-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L60-L63)
4. El handler valida la fecha y, en los términos del portal, la versión. [PortalTermsHandler.java · 80-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L80-L83), [QrTermsHandler.java · 102-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L102-L103)
5. El handler llama al servicio de dominio por su puerto, `TermsService`. El del portal también usa el puerto de analítica, y el del QR, el de descifrado. [PortalTermsHandler.java · 93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L93), [PortalTermsHandler.java · 102-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L102-L103), [QrTermsHandler.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L81)
6. El servicio de dominio implementa `TermsService` y pide el cifrado, el guardado y la analítica por puertos. [PortalTermsService.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L26-L31), [PortalTermsService.java · 70-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L70-L75)
7. Cinco adaptadores implementan los puertos de tablas, cifrado, descifrado y analítica. [PortalTermsDynamoRepository.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L33), [QrTermsDynamoRepository.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/QrTermsDynamoRepository.java#L22), [RSAEncryptionLibrary.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L19), [AESDecryptionLibrary.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L11), [AnalyticEventAcceptTermsLibrary.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L28)
8. Los dos handlers importan `ConfigProperties`, de infraestructura. [PortalTermsHandler.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L23), [QrTermsHandler.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L22). Ver [Desviaciones del estilo](desviaciones.md).
9. El validador del dominio lanza una excepción de aplicación. [ArgumentValidator.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L11). Ver [Desviaciones del estilo](desviaciones.md).

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Aceptar términos del portal](../api/terminos-portal/aceptar-terminos.md).

```mermaid
flowchart TD
  accTitle: Capas del código de Legal Matter
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler"]
  MAP["Mapper"]
  VAL["Validador"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  EXT["Externos: DynamoDB<br/>y SQS"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. La deja pasar"| CTL
  CTL -->|"3. Pasa los datos"| HDL
  HDL -->|"4. Convierte el body"| MAP
  HDL -->|"5. Valida versión y fecha"| VAL
  HDL -->|"6. Lógica de negocio"| SVC
  SVC -->|"7. Usa la interfaz"| PRT
  PRT -->|"8. Lo implementa"| ADP
  ADP -->|"9. Guarda y avisa"| EXT
  HDL -.->|"10. Lanza un error"| EXC
  EXC -.->|"11. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
2. Si la petición no trae `idtoken`, o el token se puede leer, el filtro la deja pasar. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
3. El controlador escribe los datos en el log y los pasa al handler. [PortalTermsController.java · 61-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L61-L90)
4. El handler convierte el body en un modelo. [PortalTermsHandler.java · 76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L76)
5. El handler valida la versión y la fecha. [PortalTermsHandler.java · 79-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L79-L83)
6. El handler completa el modelo con la configuración y llama al servicio de dominio. [PortalTermsHandler.java · 88-93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L88-L93)
7. El servicio cifra el documento, guarda y avisa a analítica, siempre por puertos. [PortalTermsService.java · 70-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L70-L75)
8. Un adaptador implementa cada puerto. [RSAEncryptionLibrary.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L33-L42), [PortalTermsDynamoRepository.java · 56-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L56-L83), [AnalyticEventAcceptTermsLibrary.java · 58-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L58-L91)
9. El adaptador habla con lo externo. [PortalTermsDynamoRepository.java · 79-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L79-L82)
10. El handler atrapa casi todos los errores y responde HTTP 200 con `stateCode` `"01"`. Llegan al manejador los del mapper y los que ocurren dentro de ese mismo bloque de error. [PortalTermsHandler.java · 76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L76), [PortalTermsHandler.java · 96-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L96-L123)
11. El manejador convierte la excepción en la respuesta HTTP. [DataExceptionHandler.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/handler/DataExceptionHandler.java#L30-L38), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/GeneralExceptionHandler.java#L24-L27)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken`, si llega, y rechaza la petición si no lo puede leer (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controlador | Entrada | `infraestructure/entry/points/controller` | Recibe la petición HTTP, la escribe en el log y se la pasa al handler |
| Handler | Aplicación | `application/handler` | Ejecuta el caso de uso: valida, completa los datos, llama al dominio y decide la respuesta |
| Mapper | Aplicación | `application/mapper` | Convierte el body en un modelo del dominio y pone la fecha actual |
| Validador | Dominio | `domain/validator` | Comprueba la versión y la fecha de aceptación |
| Servicio de dominio | Dominio | `domain/service` | Cifra el documento, guarda la aceptación y, en los términos del portal, deja el evento de analítica |
| Puerto | Dominio | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa los puertos: las dos tablas de DynamoDB, el cifrado, el descifrado y la analítica |
| Manejador de excepciones | Aplicación (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `application/exception` | Convierte un error en la respuesta HTTP que recibe el cliente. Ver [Cómo responde la API](../api/index.md#cómo-responde-la-api) |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
