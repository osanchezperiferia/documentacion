---
title: Organización del código
summary: Cómo está ordenado el código de Product Bond Gateway en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Product Bond Gateway: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Product Bond Gateway
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controlador"]
  end
  subgraph APP["Aplicación"]
    HDL["Handler"]
    MAP["Mappers"]
    DTO["Body y respuesta"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    MOD["Modelos que validan"]
    PRT["Puertos (interfaces)"]
    EXC["Manejadores de excepciones"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Proveedores"]
    CFG["Configuración de AWS"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| MAP
  MAP -->|"3. Construye"| MOD
  HDL -->|"4. Usa"| PRT
  SVC -->|"5. Usa"| PRT
  ADP -->|"6. Implementa"| PRT
  ADP -->|"7. Usa"| PRV
  MOD -.->|"8. Desviación"| DTO
  PRT -.->|"9. Desviación"| DTO
  SVC -.->|"10. Desviación"| CFG
```

**Paso a paso del diagrama**

1. El controlador solo recibe la petición y le pasa el body y la petición al handler. [ProductBondController.java · 57-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L57-L62)
2. El handler pide a los dos mappers el modelo de la solicitud y el de las cabeceras. [ProductBondHandler.java · 37-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/handler/ProductBondHandler.java#L37-L43)
3. Los mappers construyen los modelos del dominio, que validan los datos al crearse. [ProductBondMapper.java · 27-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/mapper/ProductBondMapper.java#L27-L30), [HeadersMapper.java · 30-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L30-L37)
4. El handler llama al servicio a través de su puerto de entrada, `ProductBondServicePort`. [ProductBondHandler.java · 28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/handler/ProductBondHandler.java#L28), [ProductBondServicePort.java · 16-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/port/api/ProductBondServicePort.java#L16-L19)
5. Los servicios de dominio piden lo externo a través de puertos. [ProductBondService.java · 35-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L35-L39)
6. Un adaptador de infraestructura implementa cada puerto: la dependencia apunta hacia el dominio. [ProductBondIntegrationAdapter.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductBondIntegrationAdapter.java#L20), [UserCacheAdapter.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/usercache/UserCacheAdapter.java#L21)
7. Los adaptadores delegan en proveedores, que hablan con DynamoDB, el servicio de productos y las librerías. [ProductBondIntegrationAdapter.java · 29-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductBondIntegrationAdapter.java#L29-L39), [ProductManagementIntegrationAdapter.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementIntegrationAdapter.java#L31-L35)
8. Los modelos del dominio se construyen con las clases del body, que están en `application`. [ProductBondGateway.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/ProductBondGateway.java#L19), [InformationContact.java · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/InformationContact.java#L15)
9. El puerto de entrada devuelve la respuesta de `application`. [ProductBondServicePort.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/port/api/ProductBondServicePort.java#L11)
10. Una utilidad del dominio lee Parameter Store con un método de la configuración de AWS. Todas están en [Desviaciones del estilo](desviaciones.md). [CommonUtil.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L11)

## Cómo recorre una petición el código

El ejemplo es [Solicitar vinculación](../api/vinculacion/solicitar-vinculacion.md), el único endpoint.

```mermaid
flowchart TD
  accTitle: Capas del código de Product Bond Gateway
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler"]
  MAP["Mappers"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  PRV["Proveedor"]
  EXT["Externos: DynamoDB, Redis,<br/>servicio de productos y SQS"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Con los datos del token"| CTL
  CTL -->|"3. Pasa el body"| HDL
  HDL -->|"4. Arma los modelos"| MAP
  HDL -->|"5. Lógica de negocio"| SVC
  SVC -->|"6. Usa la interfaz"| PRT
  PRT -->|"7. Lo implementa"| ADP
  ADP -->|"8. Delega"| PRV
  PRV -->|"9. DynamoDB, HTTP, Redis o SQS"| EXT
  MAP -.->|"10. Lanza un error"| EXC
  SVC -.->|"11. Lanza un error"| EXC
  EXC -.->|"12. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
2. Si trae `idtoken`, el filtro lo descifra y deja en la petición el usuario, el comercio y los atributos de `cipher.id-token.session-attributes`. [application.yml · 42-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L42-L48)
3. El controlador recibe el body y se lo pasa al handler, junto con la petición. [ProductBondController.java · 57-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L57-L62)
4. El handler arma primero el modelo de la solicitud y después el de las cabeceras. Los dos validan al construirse. [ProductBondHandler.java · 41-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/handler/ProductBondHandler.java#L41-L42)
5. El handler llama al servicio de dominio. [ProductBondService.java · 55-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L55-L78)
6. El servicio llama a un puerto, una interfaz del dominio. [ProductBondIntegrationPort.java · 14-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/port/spi/ProductBondIntegrationPort.java#L14-L19)
7. Un adaptador implementa el puerto. [ProductBondIntegrationAdapter.java · 20-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductBondIntegrationAdapter.java#L20-L39)
8. El adaptador delega en un proveedor de `infrastructure/provider`. [ProductBondGatewayPersistenceImpl.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L29)
9. El proveedor habla con lo externo. [ProductBondGatewayPersistenceImpl.java · 37-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L37-L58)
10. Si un dato no es válido, el modelo lanza una excepción de validación. [ArgumentValidator.java · 34-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L34-L43)
11. Si falla el guardado o falta el comercio del token, el servicio la envuelve en `GlobalException`. [ProductBondService.java · 65-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L65-L71)
12. El manejador de esa excepción la convierte en la respuesta HTTP que recibe el cliente. [GlobalExceptionHandler.java · 34-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L34-L78)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (en la librería de cifrado) | — | Descifra el `idtoken` y deja sus datos en la petición (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controlador | Entrada | `application/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handler | Aplicación | `application/handler` | Pide los modelos a los mappers y llama al servicio por su puerto |
| Mapper | Aplicación | `application/mapper` | Convierte el body y las cabeceras en modelos del dominio |
| Servicio de dominio | Dominio | `domain/service` | Guarda la solicitud y lanza el producto, los correos y la analítica |
| Modelo | Dominio | `domain/model` | Los datos de la solicitud, del contacto y de las cabeceras. Sus constructores validan con `ArgumentValidator` |
| Puerto | Dominio | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Manejador de excepciones | Dominio (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `domain/exception/handler` | Convierte un error en la respuesta HTTP que recibe el cliente. La Salida del endpoint dice qué respuestas producen |
| Adaptador | Infraestructura | `infrastructure/adapter` | Implementa los puertos y delega en un proveedor o en una librería |
| Proveedor | Infraestructura | `infrastructure/provider` | Las filas y el guardado en DynamoDB, el cliente HTTP del servicio de productos, las cachés y las propiedades |
| Configuración | Infraestructura | `infrastructure/configuration` | La clase principal, los clientes de DynamoDB, KMS y Parameter Store y el tiempo de espera de los clientes HTTP |

El detalle del endpoint por capa está en la tabla Elementos de su página.
