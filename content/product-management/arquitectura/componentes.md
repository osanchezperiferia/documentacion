---
title: Organización del código
summary: Cómo está ordenado el código de Product Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Product Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Product Management
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controlador"]
    LIS["Listener de la cola"]
  end
  subgraph APP["Aplicación"]
    HDL["Handler"]
    MAP["Mappers"]
    DTO["Petición y respuesta"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    MOD["Modelos"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Proveedores"]
  end
  CTL -->|"1. Usa"| HDL
  LIS -->|"2. Usa"| PRT
  HDL -->|"3. Usa"| MAP
  HDL -->|"4. Usa"| PRT
  PRT -->|"5. Lo implementa"| SVC
  SVC -->|"6. Usa"| MOD
  SVC -->|"7. Usa"| PRT
  ADP -->|"8. Implementa"| PRT
  ADP -->|"9. Usa"| PRV
  SVC -.->|"10. Desviación"| DTO
  MOD -.->|"11. Desviación"| DTO
```

**Paso a paso del diagrama**

1. El controlador recibe la petición, junta sus cabeceras y le pasa el trabajo al handler. [ProductManagementController.java · 82-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L82-L96)
2. El listener recibe el mensaje de la cola y se lo pasa al servicio de dominio por su puerto, sin handler. [ProductManagementListener.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L29-L35)
3. El handler pide a los mappers el modelo de las cabeceras y el del producto. [ProductManagementHandler.java · 42-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L42-L47)
4. El handler llama al puerto de entrada del dominio, `ProductManagementServicePort`. [ProductManagementHandler.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L30), [ProductManagementServicePort.java · 19-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/port/api/ProductManagementServicePort.java#L19-L30)
5. El servicio de dominio implementa ese puerto. [ProductManagementService.java · 40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L40)
6. El servicio trabaja con los modelos del dominio, que validan el producto al crearse. [ProductManagement.java · 59-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L59-L93)
7. El servicio pide lo externo a través de los puertos de salida (`domain/port/spi`). [ProductManagementService.java · 42-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L42-L45)
8. Un adaptador de infraestructura implementa cada puerto de salida: la dependencia apunta hacia el dominio. [ProductManagementIntegrationAdapter.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementIntegrationAdapter.java#L21), [UserCacheAdapter.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L18)
9. El adaptador delega en un proveedor, que es el que habla con DynamoDB, Redis o la cola. [ProductManagementIntegrationAdapter.java · 23-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementIntegrationAdapter.java#L23-L32), [ProductManagementImpl.java · 36-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L36-L45)
10. El puerto de entrada y el servicio de dominio responden con la respuesta HTTP y las clases de `application/data`. [ProductManagementServicePort.java · 21-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/port/api/ProductManagementServicePort.java#L21-L27), [ProductManagementService.java · 14-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L14-L16). Ver [Desviaciones del estilo](desviaciones.md).
11. El modelo `ProductManagement` se construye a partir de la petición de `application/data`. [ProductManagement.java · 17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L17), [ProductManagement.java · 59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L59). Ver [Desviaciones del estilo](desviaciones.md).

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Actualizar producto](../api/productos/actualizar.md) y, para la cola, [Actualizar productos](../procesos/actualizar-productos.md).

```mermaid
flowchart TD
  accTitle: Capas del código de Product Management
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  LIS["Listener de la cola"]
  HDL["Handler"]
  MAP["Mappers"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  PRV["Proveedor"]
  EXT["Externos: DynamoDB,<br/>Redis y SQS"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Con idtoken revisado"| CTL
  CTL -->|"3. Cabeceras y body"| HDL
  HDL -->|"4. Valida y arma"| MAP
  HDL -->|"5. Lógica de negocio"| SVC
  LIS -->|"6. Pasa el mensaje"| SVC
  SVC -->|"7. Usa la interfaz"| PRT
  PRT -->|"8. Lo implementa"| ADP
  ADP -->|"9. Delega"| PRV
  PRV -->|"10. DynamoDB, Redis o SQS"| EXT
  MAP -.->|"11. Lanza un error"| EXC
  EXC -.->|"12. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado y por `GangwayClientFilter`, que no hace nada. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). [GangwayClientFilter.java · 19-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/util/GangwayClientFilter.java#L19-L28)
2. Si el filtro de sesión no la rechaza, llega al controlador. [ProductManagementController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L45)
3. El controlador pasa todas las cabeceras, en minúsculas, y el contenido de `data` al handler. [ProductManagementController.java · 161-175](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L161-L175), [ProductManagementController.java · 177-183](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L177-L183)
4. El handler arma el modelo de las cabeceras y el del producto; los dos validan al crearse. [ProductManagementHandler.java · 54-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L54-L59), [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39)
5. El handler llama al servicio de dominio. [ProductManagementHandler.java · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L58)
6. En el proceso asíncrono, el listener le pasa el mensaje al servicio, sin filtro, controlador ni handler. [ProductManagementListener.java · 33-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L33-L35)
7. El servicio llama a los puertos de salida. [ProductManagementService.java · 176-194](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L176-L194)
8. Un adaptador implementa cada puerto. [ProductManagementIntegrationAdapter.java · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementIntegrationAdapter.java#L39-L42)
9. El adaptador delega en un proveedor. [ProductManagementIntegrationAdapter.java · 41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementIntegrationAdapter.java#L41)
10. El proveedor habla con lo externo. [ProductManagementImpl.java · 113-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L113-L151)
11. Si una cabecera o un campo no es válido, el modelo lanza `BadRequestException`. [ArgumentValidator.java · 23-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L23-L59)
12. El manejador de esa excepción la convierte en HTTP 200 con `stateCode` `4100`. Los demás errores del negocio no llegan aquí: el servicio los convierte en un `stateCode`. [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada | `domain/util` y la librería de cifrado | `GangwayClientFilter` deja pasar todo; el filtro de sesión de la librería revisa el `idtoken` (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controlador | Entrada | `application/controller` | Recibe la petición HTTP, junta las cabeceras y se la pasa al handler |
| Listener | Entrada | `application/jms` | Recibe un mensaje de la cola de SQS y se lo pasa al servicio de dominio. Ver [Procesos asíncronos](../procesos/index.md) |
| Handler | Aplicación | `application/handler` | Arma el modelo de las cabeceras y el del producto, y llama al servicio de dominio |
| Mapper | Aplicación | `application/mapper` | Convierte las cabeceras y la petición en modelos del dominio |
| Servicio de dominio | Dominio | `domain/service` | Lógica de negocio: lee el usuario, guarda o cambia el producto, pide el correo y deja la analítica, y decide el `stateCode` |
| Modelo y validador | Dominio | `domain/model`, `domain/validator` | Los modelos validan sus datos al crearse con `ArgumentValidator` |
| Puerto | Dominio | `domain/port/api`, `domain/port/spi` | Interfaces del servicio de dominio (`api`) y de lo externo (`spi`) |
| Adaptador | Infraestructura | `infrastructure/adapter` | Implementa los puertos de salida y delega en un proveedor |
| Proveedor | Infraestructura | `infrastructure/provider` | Habla con DynamoDB, con Redis por la librería, con la cola de notificaciones y con la configuración |
| Manejador de excepciones | Dominio (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `domain/exception/handler` | Convierte `BadRequestException` en HTTP 200 con `stateCode` `4100`. El otro manejador, el de `GlobalException`, nunca se usa |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
