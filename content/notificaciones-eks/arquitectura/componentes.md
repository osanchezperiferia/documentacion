---
title: Organización del código
summary: Cómo está ordenado el código de Notificaciones EKS en anillos hexagonales y en qué orden los recorre un mensaje.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Notificaciones EKS: qué parte recibe el pedido, qué parte tiene las reglas del aviso y qué parte habla con la cola, la tabla y el gateway. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Notificaciones EKS
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    LIS["Listener de la cola"]
  end
  subgraph APP["Aplicación"]
    HDL["Handler"]
    FAB["Fábricas y catálogos"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicio de dominio"]
    MOD["Notificación y tipos de aviso"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    CLI["Cliente HTTP del gateway"]
    CFG["Configuración"]
  end
  LIS -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| FAB
  HDL -->|"3. Usa"| SVC
  HDL -->|"4. Usa"| MOD
  HDL -->|"5. Usa"| PRT
  ADP -->|"6. Implementa"| PRT
  SVC -.->|"7. Desviación"| CLI
  HDL -.->|"8. Desviación"| CFG
  FAB -.->|"9. Desviación"| CFG
```

**Paso a paso del diagrama**

1. El listener convierte el mensaje y llama al handler. [NotificationListener.java · 46-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L46-L51)
2. El handler pide las cabeceras y el body a dos fábricas. La del body usa un catálogo por tipo de aviso. [NotificationDataHandler.java · 55-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L55-L58), [RequestBodyFactory.java · 53-56](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L53-L56)
3. El handler llama al servicio de dominio. [NotificationDataHandler.java · 55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L55)
4. La notificación, en el dominio, tiene las reglas: configurar el tipo, cargar la plantilla y validar. [Notification.java · 62-128](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L62-L128)
5. El handler lee la plantilla a través de un puerto. La fábrica de cabeceras pide el token a través de otro. [NotificationDataHandler.java · 82-83](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L82-L83), [RequestHeadersFactory.java · 44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L44)
6. Un adaptador implementa cada puerto. [TemplateDynamoAdapter.java · 27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoAdapter.java#L27), [NotificationProducerAdapter.java · 25](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationProducerAdapter.java#L25), [AthTokenManager.java · 16](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L16)
7. El servicio de dominio usa directamente la clase que llama al gateway. [NotificationService.java · 29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L29). Ver [Desviaciones del estilo](desviaciones.md).
8. El handler usa la clase de configuración. [NotificationDataHandler.java · 34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L34). Ver [Desviaciones del estilo](desviaciones.md).
9. La fábrica de cabeceras también la usa. [RequestHeadersFactory.java · 20](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L20). Ver [Desviaciones del estilo](desviaciones.md).

## Cómo recorre un mensaje el código

El servicio tiene un solo recorrido, el de [Enviar notificación](../procesos/enviar-notificacion.md).

```mermaid
flowchart TD
  accTitle: Capas del código de Notificaciones EKS
  accDescr: El recorrido de un mensaje desde la cola hasta el gateway
  COL["Cola de notificaciones"]
  LIS["Listener"]
  HDL["Handler"]
  DOM["Notificación"]
  FAB["Fábricas y catálogos"]
  SVC["Servicio de dominio"]
  CLI["Cliente HTTP"]
  EXT["Gateway de notificaciones"]
  PRO["Puerto y adaptador de la cola"]
  COL -->|"1. Mensaje"| LIS
  LIS -->|"2. Llama"| HDL
  HDL -->|"3. Completa y valida"| DOM
  HDL -->|"4. Arma cabeceras y body"| FAB
  HDL -->|"5. Llama"| SVC
  SVC -->|"6. Llama"| CLI
  CLI -->|"7. POST"| EXT
  LIS -->|"8. Si hay que reintentar"| PRO
  PRO -->|"9. Mensaje"| COL
```

**Paso a paso del diagrama**

1. Micronaut JMS lee la cola y convierte el JSON en `NotificationMessage`. [NotificationListener.java · 45-46](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45-L46)
2. El listener pasa el mensaje a la clase del dominio y llama al handler. [NotificationListener.java · 49-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L49-L51)
3. El handler cuenta el intento, configura el tipo de aviso, carga la plantilla y valida. [NotificationDataHandler.java · 42-53](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L42-L53)
4. Las fábricas arman las cabeceras, con el token, y el body. [RequestHeadersFactory.java · 25-47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L25-L47), [RequestBodyFactory.java · 27-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L27-L58)
5. El handler entrega las dos cosas al servicio de dominio. [NotificationDataHandler.java · 55-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L55-L58)
6. El servicio llama al cliente y decide el resultado. [NotificationService.java · 32-48](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L32-L48)
7. El cliente hace el `POST` e interpreta la respuesta. [NotificationConsumerHttp.java · 52-82](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L52-L82)
8. Si el resultado pide reintento, el listener usa el puerto de la cola. [NotificationListener.java · 56-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L56-L59)
9. El adaptador convierte la notificación en mensaje y lo deja en la cola. [NotificationProducerAdapter.java · 32-35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationProducerAdapter.java#L32-L35)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Listener | Entrada | `infraestructure/adapter/jms` | Lee la cola, llama al handler y pide el reintento |
| Handler | Aplicación | `application/handler` | Ordena los pasos del envío y atrapa los errores |
| Fábricas | Aplicación | `application/factory` | Arman las cabeceras y el body para el gateway |
| Catálogos | Aplicación | `application/strategy` | Una clase por tipo de aviso con los datos que lleva en `CatalogueInfo` |
| Mensaje y conversión | Aplicación | `application/data` | La clase del mensaje de la cola y su paso a la del dominio |
| Servicio de dominio | Dominio | `domain/service` | Llama al gateway y decide si el envío fue exitoso |
| Modelo | Dominio | `domain/model`, `domain/enums` | La notificación, los tipos de aviso, los resultados y el JSON del gateway |
| Puerto | Dominio | `domain/port` | Interfaces para la plantilla, la cola y el token |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa los puertos y llama al gateway |
| Configuración | Infraestructura | `infraestructure/configuration` | Crea los clientes de SQS y HTTP y lee las propiedades |

Ningún código usa el paquete `domain/model/mutation`, `TokenResponseDto` ni `NotificationParameter`. [MutationRequest.java · 7-14](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/mutation/MutationRequest.java#L7-L14), [TokenResponseDto.java · 7-26](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/dto/TokenResponseDto.java#L7-L26), [NotificationParameter.java · 18-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notificationrespmodel/NotificationParameter.java#L18-L28)

El detalle de cada clase está en la tabla Elementos de [Enviar notificación](../procesos/enviar-notificacion.md#elementos).
