---
title: Organización del código
summary: Cómo está ordenado el código de Commerce Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Commerce Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Commerce Management
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
    LIS["Listeners de colas"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    FAC["Factories"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    MOD["Modelos"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
  end
  CTL -->|"1. Usa"| HDL
  LIS -->|"2. Usa"| HDL
  HDL -->|"3. Usa"| FAC
  HDL -->|"4. Usa"| SVC
  HDL -->|"5. Usa"| PRT
  SVC -->|"6. Usa"| PRT
  SVC -->|"7. Usa"| MOD
  ADP -->|"8. Implementa"| PRT
  SVC -.->|"9. Desviación"| ADP
  HDL -.->|"10. Desviación"| ADP
  DOM -.->|"11. Desviación"| APP
  FAC -.->|"12. Desviación"| INF
```

**Paso a paso del diagrama**

1. Los controladores reciben la petición y le pasan el trabajo a un handler. [CommerceProfileController.java · 131-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L131-L137)
2. Los listeners reciben el mensaje de la cola y le pasan el trabajo a un handler. [UpdateCommerceListener.java · 43-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L43-L58)
3. El handler pide a las factories los modelos que necesita. [CommerceProfileHandler.java · 105-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L105-L106)
4. El handler llama a servicios de dominio. [CommerceProfileHandler.java · 103-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L103-L127)
5. Trece handlers también llaman directamente a un puerto del dominio, sin pasar por un servicio. `SaveCommerceHandler`, `UpdateCommerceHandler` y `BlacklistDictionaryHandler` usan puertos de repositorio, DAO o cifrado. `CommerceProfileHandler`, `FindCommerceProfileByUsernameHandler`, `FindImageHandler`, `FindQrImageHandler`, `PublicCityHandler`, `PublicDepartmentHandler`, `QrCommerceDataHandler`, `UpdateCommerceProfileHandler`, `UploadImageHandler` y `UploadQrImageHandler` usan puertos de cifrado o de analítica. [SaveCommerceHandler.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/SaveCommerceHandler.java#L26), [UpdateCommerceHandler.java · 16-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L16-L17), [BlacklistDictionaryHandler.java · 18-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BlacklistDictionaryHandler.java#L18-L19), [CommerceProfileHandler.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L41), [FindCommerceProfileByUsernameHandler.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindCommerceProfileByUsernameHandler.java#L26), [FindImageHandler.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindImageHandler.java#L25-L26), [FindQrImageHandler.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L34), [PublicCityHandler.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L32), [PublicDepartmentHandler.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L31), [QrCommerceDataHandler.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QrCommerceDataHandler.java#L21-L22), [UpdateCommerceProfileHandler.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L44), [UploadImageHandler.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L42-L45), [UploadQrImageHandler.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadQrImageHandler.java#L28)
6. El servicio de dominio pide lo externo a través de un puerto, una interfaz del dominio. [CommerceProfileSaveService.java · 48-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileSaveService.java#L48-L58), [CommerceProfileRepository.java · 14-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/repository/CommerceProfileRepository.java#L14-L22)
7. El servicio de dominio trabaja con los modelos del dominio. [CommerceProfileSaveService.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileSaveService.java#L11)
8. Un adaptador de infraestructura implementa el puerto: la dependencia apunta hacia el dominio. [CommerceProfileRepositoryDynamodb.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L29)
9. Algunos servicios y puertos del dominio importan clases de infraestructura o del AWS SDK y de Jedis. [FindCommerceProfileService.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileService.java#L16), [UploadImageService.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadImageService.java#L11)
10. Nueve handlers importan clases de infraestructura, como `CommerceProfile` o `ParametersCommerce`. [FindQrImageHandler.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L22), [BankHandler.java · 5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BankHandler.java#L5)
11. Algunos servicios, modelos y puertos del dominio importan clases de `application`. [DeptService.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DeptService.java#L11), [NotificationModel.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/notification/NotificationModel.java#L14)
12. Cuatro factories de aplicación importan clases de infraestructura: `CommerceProfileCacheFactory` y `UpdateCommerceProfileFactory` importan `CommerceProfile`, y `NotificationFactory` y `NotificationQrGeneratedFactory` importan `EmailParameters`. [CommerceProfileCacheFactory.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L13), [UpdateCommerceProfileFactory.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L14), [NotificationFactory.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationFactory.java#L13), [NotificationQrGeneratedFactory.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationQrGeneratedFactory.java#L13)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Crear perfil](../api/perfil-comercio/crear.md) y, donde ese endpoint no pasa, la [Actualización del perfil](../procesos/actualizacion-perfil.md).

```mermaid
flowchart TD
  accTitle: Capas del código de Commerce Management
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  LIS["Listener de cola"]
  HDL["Handler"]
  FAC["Factory"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  EXT["Externos: servicios HTTP,<br/>DynamoDB, Redis, S3 y SQS"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Deja pasar"| CTL
  LIS -->|"3. Mensaje de la cola"| HDL
  CTL -->|"4. Delega"| HDL
  HDL -->|"5. Arma modelos"| FAC
  HDL -->|"6. Ejecuta"| SVC
  SVC -->|"7. Pide"| PRT
  PRT -->|"8. Lo implementa"| ADP
  ADP -->|"9. Llama"| EXT
  HDL -->|"10. Excepción"| EXC
```

**Paso a paso del diagrama**

1. El cliente envía la petición. [CommerceProfileController.java · 116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L116)
2. El [filtro de sesión](../api/index.md#filtro-de-sesión) de la librería de cifrado revisa el `idtoken`, si viene, y deja pasar la petición. Comprobado en `SessionFilter.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`.
3. En los procesos, el listener recibe el mensaje y llama al handler, sin pasar por el filtro. [UpdateCommerceListener.java · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L58)
4. El controlador recibe el `idtoken` y el body y llama a `CommerceProfileHandler`. [CommerceProfileController.java · 131-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L131-L137)
5. El handler arma el modelo del comercio y el del perfil de cliente con sus factories. [CommerceProfileHandler.java · 105-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L105-L106)
6. Valida la dirección, lee la sesión del usuario, deja el perfil de cliente en su cola y guarda el comercio. [CommerceProfileHandler.java · 103-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L103-L127)
7. `CommerceProfileSaveService` busca el comercio por usuario y lo guarda por medio del puerto `CommerceProfileRepository`. [CommerceProfileSaveService.java · 48-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileSaveService.java#L48-L58)
8. `CommerceProfileRepositoryDynamodb` implementa ese puerto. [CommerceProfileRepositoryDynamodb.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L29)
9. El adaptador escribe en la tabla de comercios con el cliente mejorado de DynamoDB. [CommerceProfileRepositoryDynamodb.java · 76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L76)
10. Si algo lanza una excepción, la convierte en respuesta su manejador global. Ver [Cómo responde la API](../api/index.md#cómo-responde-la-api). [GeneralExceptionHandler.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L25)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada | Librería `dale-portal-lib-encryption-utilities` | Revisa el `idtoken`, si viene, antes de que la petición llegue al controlador |
| Controlador | Entrada | `infraestructure/entry/points/controller` | Seis clases, una por grupo de la API: reciben la petición y llaman a un handler |
| Listener | Entrada | `infraestructure/adapter/queue` | Cuatro clases: reciben el mensaje de una cola y llaman a un handler |
| Handler | Aplicación | `application/handler` | 23 clases, una por caso de uso: ordenan los pasos del caso |
| Factory | Aplicación | `application/factory` | 14 clases que arman modelos, eventos y mensajes |
| Manejador de excepciones | Aplicación | `application/handler/exception` | 19 clases que convierten cada excepción en una respuesta HTTP |
| Servicio de dominio | Dominio | `domain/service` | 34 clases con la lógica del negocio |
| Puerto | Dominio | `domain/port` | 30 interfaces con las que el dominio pide algo al exterior |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementan los puertos: DynamoDB, Redis, S3, SQS, clientes HTTP, cifrado y librerías internas; 26 implementan un puerto |
| Configuración | Infraestructura | `infraestructure/configuration` | Ocho clases que crean los clientes de DynamoDB, S3, SQS y HTTP y leen parámetros |

Los conteos salen de los archivos `.java` de cada carpeta en el commit del manifest.
