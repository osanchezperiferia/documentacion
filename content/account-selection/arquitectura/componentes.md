---
title: Organización del código
summary: Cómo está ordenado el código de Account Selection en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Account Selection: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con la base de datos. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Account Selection
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controlador"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    MAP["Mapper"]
    VAL["Validación de cabecera"]
    DAT["Clases de petición y respuesta"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicio de la cuenta"]
    MOD["Modelos y validaciones"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Acceso a DynamoDB"]
    CFG["Propiedades, clientes de AWS y evento de log"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| MAP
  HDL -->|"3. Usa el puerto de entrada"| PRT
  SVC -->|"4. Implementa y usa"| PRT
  MAP -->|"5. Arma"| MOD
  ADP -->|"6. Implementa"| PRT
  ADP -->|"7. Usa"| PRV
  SVC -.->|"8. Desviación"| DAT
  MOD -.->|"9. Desviación"| DAT
  HDL -.->|"10. Desviación"| ADP
  VAL -.->|"11. Desviación"| CFG
  CTL -.->|"12. Desviación"| CFG
```

**Paso a paso del diagrama**

1. El controlador recibe la petición, pasa las cabeceras a un mapa y le pasa los datos a su handler. [AccountController.java · 82-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L82-L96), [AccountController.java · 185-191](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L185-L191)
2. El handler de la cuenta usa el mapper para leer el token de la cuenta y armar el modelo del dominio. [AccountHandler.java · 53-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L53-L67)
3. Llama al servicio por el puerto de entrada `AccountServicePort`. [AccountHandler.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L35)
4. El servicio implementa ese puerto y pide la tabla por el puerto de salida `AccountIntegrationPort`. [AccountService.java · 34-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L34-L44)
5. El modelo `AccountProduct` valida los datos al crearse. [AccountProduct.java · 52-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L52-L106)
6. Dos adaptadores implementan los puertos de salida: la dependencia apunta hacia el dominio. [AccountIntegrationAdapter.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L20), [ParameterStoreAdapter.java · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ParameterStoreAdapter.java#L16)
7. El adaptador de la tabla le pasa el trabajo a `AccountIntegrationImpl`, que usa `DynamoDBMapper`. [AccountIntegrationAdapter.java · 31-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L31-L47)
8. El puerto de entrada y el servicio devuelven `ResponseAccountSelected`, una clase de `application/data`. Ver [Desviaciones del estilo](desviaciones.md). [AccountServicePort.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/port/api/AccountServicePort.java#L11)
9. El modelo y el validador del dominio reciben `RequestAccountProduct`, el body HTTP. [AccountProduct.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L19), [ArgumentValidator.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L11)
10. El handler de las cuentas por comercio usa directamente el adaptador de infraestructura, sin pasar por el dominio. [CommerceHandler.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L11)
11. La validación de la cabecera `Application` usa `ParameterStore`, de infraestructura, no su puerto. [HeaderValidator.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L12)
12. El controlador usa la anotación `@EventLog`, de `infrastructure/configuration/events`. [AccountController.java · 21-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L21-L24)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Asociar cuenta](../api/cuenta-seleccionada/asociar-cuenta.md), el endpoint que usa más piezas.

```mermaid
flowchart TD
  accTitle: Capas del código de Account Selection
  accDescr: El recorrido de una asociación de cuenta desde el filtro hasta la tabla y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler"]
  VAL["Validación de cabecera"]
  MAP["Mapper y modelo"]
  SVC["Servicio de la cuenta"]
  PRT["Puerto de salida"]
  ADP["Adaptador y acceso a DynamoDB"]
  EXT["Externos: DynamoDB y KMS"]
  EXC["Manejadores de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Con el comercio del token"| CTL
  CTL -->|"3. Pasa cabeceras y body"| HDL
  HDL -->|"4. Revisa Application"| VAL
  HDL -->|"5. Lee el token y valida"| MAP
  HDL -->|"6. Pide asociar"| SVC
  SVC -->|"7. Usa"| PRT
  PRT -->|"8. Implementado por"| ADP
  ADP -->|"9. Consulta y guarda"| EXT
  HDL -.->|"10. Lanza un error"| EXC
  EXC -.->|"11. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
2. El filtro descifra `idtoken` y deja en la petición el usuario y el comercio del token. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
3. El controlador recibe las cabeceras y el body y se los pasa al handler. [AccountController.java · 121-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L121-L136)
4. El handler revisa que la cabecera `Application` esté en la lista de `header.application`. [AccountHandler.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L63), [HeaderValidator.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L29-L35)
5. El mapper lee la cuenta del token del body y el modelo valida los campos. [AccountMapper.java · 39-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L39-L43)
6. El handler llama al servicio. [AccountHandler.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L64)
7. El servicio toma el comercio de la sesión y llama al puerto de salida. [AccountService.java · 60-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L60-L67)
8. El adaptador pasa el modelo a `AccountProductDTO` y se lo da a `AccountIntegrationImpl`. [AccountIntegrationAdapter.java · 37-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L37-L41)
9. `AccountIntegrationImpl` consulta la fila y la guarda con el estado nuevo; el cliente de DynamoDB usa KMS para el número de cuenta. [AccountIntegrationImpl.java · 60-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L60-L97)
10. Las validaciones, el token y el servicio lanzan excepciones. [AccountService.java · 64-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L64-L66)
11. Un manejador de excepciones responde HTTP 200 con el `stateCode` del error. [RequiredValueExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L28-L35), [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32), [JwtExceptionHandler.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/exception/handler/JwtExceptionHandler.java#L29-L35)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken` y guarda el usuario y el comercio en la petición (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controlador | Entrada | `application/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handlers | Aplicación | `application/handler` | `AccountHandler` valida la cabecera y los parámetros y llama al servicio; `CommerceHandler` consulta la tabla directamente |
| Validación de cabecera | Aplicación | `application/validator` | Revisa la cabecera `Application` contra `header.application` |
| Mapper | Aplicación | `application/mapper` | Lee la cuenta del token del body o arma la cuenta DALE, y arma el modelo y el DTO |
| Servicio de dominio | Dominio | `domain/service` | Toma el comercio de la sesión, guarda, asocia y consulta la cuenta y firma el token de respuesta |
| Modelos y validaciones | Dominio | `domain/model`, `domain/validator`, `domain/enums` | Las reglas de sitio, medio de pago, producto y estado |
| Puertos | Dominio | `domain/port` | Interfaces con las que se entra al dominio y con las que el dominio pide la tabla y las propiedades |
| Adaptadores | Infraestructura | `infrastructure/adapter` | Implementan los puertos de la tabla y de las propiedades |
| Acceso a DynamoDB | Infraestructura | `infrastructure/provider/dynamodb` | Consulta y guarda las filas de la tabla de cuentas |
| Configuración | Infraestructura | `infrastructure/configuration`, `infrastructure/provider/parameterstore` | Los clientes de DynamoDB y KMS, las propiedades y el evento de log |
| Manejadores de excepciones | Dominio y Aplicación (traducen a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `domain/exception/handler`, `application/exception/handler` | Convierten los errores en `4100`, `4122` o el `stateCode` de la excepción |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
