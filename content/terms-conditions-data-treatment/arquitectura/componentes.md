---
title: Organización del código
summary: Cómo está ordenado el código de Terms Conditions Data Treatment en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Terms Conditions Data Treatment: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Terms Conditions Data Treatment
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers y mappers"]
    DAT["Clases de petición y respuesta"]
  end
  subgraph DOM["Dominio"]
    PRT["Puertos (interfaces)"]
    SVC["Servicios de dominio"]
    MOD["Modelos y validador"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Proveedores"]
  end
  LIB["Librerías internas"]
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa los puertos"| PRT
  HDL -->|"3. Crea"| MOD
  SVC -->|"4. Implementa y usa"| PRT
  SVC -->|"5. Usa"| MOD
  ADP -->|"6. Implementa"| PRT
  ADP -->|"7. Usa"| PRV
  SVC -.->|"8. Desviación"| DAT
  MOD -.->|"9. Desviación"| DAT
  SVC -.->|"10. Desviación"| LIB
```

**Paso a paso del diagrama**

1. Cada controlador recibe la petición y se la pasa a su handler. [TermsConditionsDataTreatmentController.java · 88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L88), [TermsConditionsDataTreatmentManagementController.java · 69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L69)
2. Los handlers llaman a los servicios por sus puertos de entrada. [TermsConfirmationHandler.java · 43-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsConfirmationHandler.java#L43-L44), [TermsVersionHandler.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsVersionHandler.java#L50)
3. Los mappers crean los modelos del dominio, que validan sus datos al crearse. [TermsConfirmationMapper.java · 20-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/mapper/TermsConfirmationMapper.java#L20-L23), [FingerPrintMapper.java · 27-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/mapper/FingerPrintMapper.java#L27-L30)
4. Los servicios implementan los puertos de entrada y piden lo externo por los de salida. [TermsConfirmationService.java · 42-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L42-L50), [TermsVersionService.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsVersionService.java#L26-L33)
5. Los servicios trabajan con los modelos del dominio. [TermsConfirmationService.java · 66-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L66-L67)
6. Un adaptador implementa cada puerto de salida: la dependencia apunta hacia el dominio. [TermsConfirmationAdapter.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsConfirmationAdapter.java#L21)
7. El adaptador le pasa el trabajo a un proveedor, que habla con DynamoDB, con Redis o con la configuración. [TermsConfirmationAdapter.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsConfirmationAdapter.java#L35), [UserCacheAdapter.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/usercache/UserCacheAdapter.java#L30)
8. Los servicios y sus puertos usan las clases de `application/data`. Ver [Desviaciones del estilo](desviaciones.md). [TermsConfirmationService.java · 14-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L14-L15)
9. Los modelos y el validador reciben la clase de la petición. [ConfirmationRequest.java · 14-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsconfirmation/ConfirmationRequest.java#L14-L15), [ArgumentValidator.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L11)
10. El dominio usa directamente clases de las librerías internas. [TermsConfirmationService.java · 11-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L11-L13)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Guardar confirmación](../api/confirmaciones/guardar-confirmacion.md), que pasa por todas las capas.

```mermaid
flowchart TD
  accTitle: Capas del código de Terms Conditions Data Treatment
  accDescr: El recorrido de una petición desde el filtro hasta las tablas, la caché, la cola y los manejadores de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler"]
  MAP["Mappers"]
  SVC["Servicio de dominio"]
  ANS["Servicio de analítica"]
  PRT["Puertos"]
  ADP["Adaptadores"]
  PRV["Proveedores"]
  EXT["DynamoDB y Redis"]
  COL["Cola de analítica"]
  EXC["Manejadores de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Deja seguir"| CTL
  CTL -->|"3. Pasa body y cabeceras"| HDL
  HDL -->|"4. Valida la entrada"| MAP
  HDL -->|"5. Llama al servicio"| SVC
  SVC -->|"6. Usa la interfaz"| PRT
  PRT -->|"7. Lo implementa"| ADP
  ADP -->|"8. Pide el dato"| PRV
  PRV -->|"9. Lee o escribe"| EXT
  SVC -->|"10. Pide el evento"| ANS
  ANS -->|"11. Por su puerto y su adaptador"| COL
  MAP -.->|"12. Falta un dato"| EXC
  EXC -.->|"13. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
2. Si `idtoken` falta o se puede leer, el filtro deja seguir la petición. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar`
3. El controlador pasa los datos al handler. [TermsConditionsDataTreatmentController.java · 83-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L83-L89)
4. Los mappers validan la lista de versiones y las cabeceras. [TermsConfirmationHandler.java · 42-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsConfirmationHandler.java#L42-L44)
5. El handler llama al servicio por su puerto de entrada. [TermsConfirmationHandler.java · 43-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsConfirmationHandler.java#L43-L44)
6. El servicio pide el usuario y las versiones por los puertos de salida. [TermsConfirmationService.java · 83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L83), [TermsConfirmationService.java · 156](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L156)
7. Los adaptadores implementan esos puertos. [UserCacheAdapter.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/usercache/UserCacheAdapter.java#L19), [TermsVersionAdapter.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsVersionAdapter.java#L21)
8. Cada adaptador llama a su proveedor. [TermsVersionAdapter.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsVersionAdapter.java#L34)
9. El proveedor consulta la tabla o la librería de Redis. [TermsConditionsPersistenceImpl.java · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L51-L52), [UserCacheImpl.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L33)
10. El servicio pide el evento de analítica, que corre en otro hilo. [TermsConfirmationService.java · 104-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L104-L109)
11. El adaptador de analítica arma el mensaje y la librería lo deja en la cola. [AnalyticsService.java · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L74), [AnalyticsEventAcceptTermsAdapter.java · 40-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L40-L63)
12. Un dato obligatorio ausente lanza `RequiredValueException`. [ArgumentValidator.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L27-L31)
13. El manejador responde HTTP 200 con `4100`. Los errores del propio servicio no llegan aquí: los convierte él mismo en un `stateCode`. [RequiredValueExceptionHandler.java · 36-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L36-L51), [TermsConfirmationService.java · 114-145](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L114-L145)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken` y rechaza el que no se puede leer |
| Controlador | Entrada (en un paquete de aplicación: ver [Desviaciones del estilo](desviaciones.md)) | `application/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handler | Aplicación | `application/handler` | Valida la entrada y llama al servicio por el puerto de entrada |
| Mapper | Aplicación | `application/mapper` | Convierte la petición en modelos del dominio |
| Clases de petición y respuesta | Aplicación | `application/data` | Dan la forma del JSON que se recibe y se responde |
| Servicio de dominio | Dominio | `domain/service` | Tiene las reglas: qué versión se acepta, qué se guarda, qué evento se deja y qué `stateCode` se responde |
| Modelo y validador | Dominio | `domain/model`, `domain/validator` | Guardan los datos del negocio y comprueban los obligatorios |
| Puerto | Dominio | `domain/port/api`, `domain/port/spi` | Interfaces con las que se entra al dominio y con las que el dominio habla con lo externo |
| Adaptador | Infraestructura | `infrastructure/adapter` | Implementa los puertos de salida |
| Proveedor | Infraestructura | `infrastructure/provider` | Lee y escribe en DynamoDB, lee Redis con la librería y lee las propiedades |
| Manejador de excepciones | Dominio (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `domain/exception/handler` | Convierte un error en la respuesta que recibe el cliente |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
