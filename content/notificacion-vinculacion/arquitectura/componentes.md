---
title: Organización del código
summary: Cómo está ordenado el código de Notificación Vinculación EKS en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Notificación Vinculación EKS: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. La punteada marca la dependencia que la rompe.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Notificación Vinculación EKS
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controlador"]
  end
  subgraph APP["Aplicación"]
    MAP["Mapper y datos<br/>de la petición"]
  end
  subgraph DOM["Dominio"]
    PIN["Puerto de entrada"]
    SVC["Servicio de dominio"]
    MOD["Modelos"]
    PRT["Puertos de salida"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    EXC["Excepciones y mensajes"]
  end
  CTL -->|"1. Usa"| MAP
  CTL -->|"2. Usa"| PIN
  MAP -->|"3. Usa"| MOD
  SVC -->|"4. Implementa"| PIN
  SVC -->|"5. Usa"| PRT
  SVC -->|"6. Usa"| MOD
  ADP -->|"7. Implementa"| PRT
  SVC -.->|"8. Desviación"| EXC
```

**Paso a paso del diagrama**

1. El controlador pide al mapper que pase la petición al modelo del dominio. [BondingNotificationController.java · 58-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L58-L59)
2. El controlador llama al negocio por su puerto de entrada, sin conocer la clase que lo implementa. [BondingNotificationController.java · 35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L35), [BondingNotificationController.java · 61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L61)
3. El mapper crea un `BondingNotification`, el modelo del dominio. [BondingRequestMapper.java · 29-40](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingRequestMapper.java#L29-L40)
4. El servicio de dominio implementa el puerto de entrada. [NotifyBondingService.java · 25](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L25)
5. El servicio pide lo externo por dos puertos: buscar el comercio y publicar la notificación. [NotifyBondingService.java · 29-31](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L29-L31)
6. El servicio completa el modelo con los datos del comercio. [NotifyBondingService.java · 52-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L52-L54)
7. Los adaptadores implementan los puertos de salida: la dependencia apunta hacia el dominio. [QueryCommerceAdapter.java · 41](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L41), [SnsProducerAdapter.java · 37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L37)
8. El servicio importa las excepciones y los mensajes de infraestructura. [NotifyBondingService.java · 15-16](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L15-L16). Ver [Desviaciones del estilo](desviaciones.md).

## Cómo recorre una petición el código

El diagrama usa el único endpoint del servicio, [Notificar vinculación](../api/vinculacion/notificar-vinculacion.md).

```mermaid
flowchart TD
  accTitle: Capas del código de Notificación Vinculación EKS
  accDescr: El recorrido de una petición desde el controlador hasta los sistemas externos y los manejadores de excepciones
  CLI["Cliente de la API"]
  CTL["Controlador"]
  MAP["Mapper"]
  SVC["Servicio de dominio"]
  PRT["Puerto de salida"]
  ADP["Adaptador"]
  EXT["Externos: Commerce Management<br/>y tema SNS"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| CTL
  CTL -->|"2. Convierte los datos"| MAP
  CTL -->|"3. Pasa la notificación"| SVC
  SVC -->|"4. Usa la interfaz"| PRT
  PRT -->|"5. Lo implementa"| ADP
  ADP -->|"6. HTTP o SNS"| EXT
  CTL -.->|"7. Body inválido"| EXC
  SVC -.->|"8. Lanza un error"| EXC
  EXC -.->|"9. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. La petición llega al controlador, sin filtros propios antes. [BondingNotificationController.java · 48-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L48-L49)
2. El controlador convierte la petición y le agrega el valor de `X-RqUID`. [BondingNotificationController.java · 56-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L56-L59)
3. Llama al puerto de entrada, que implementa el servicio de dominio. [BondingNotificationController.java · 61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L61), [NotifyBondingService.java · 34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L34)
4. El servicio usa los puertos de salida. [NotifyBondingService.java · 44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L44), [NotifyBondingService.java · 61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L61)
5. Cada puerto tiene su adaptador. El de búsqueda tiene además una clase de respaldo, que actúa cuando se agotan los reintentos. [QueryCommerceAdapter.java · 38-41](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L38-L41), [QueryCommerceFallBack.java · 24-35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceFallBack.java#L24-L35)
6. Los adaptadores hablan con lo externo. [QueryCommerceAdapter.java · 64](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L64), [SnsProducerAdapter.java · 54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L54)
7. Si el body no cumple las validaciones, Micronaut lanza el error antes de ejecutar el controlador. [BondingNotificationController.java · 49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L49)
8. Si falta `X-RqUID` o no hay comercio, el servicio lanza una `BondingException`. [NotifyBondingService.java · 36-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L36-L38), [NotifyBondingService.java · 50-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L50-L51)
9. Un manejador convierte el error en la respuesta HTTP. [ConstraintErrorHandler.java · 42-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/ConstraintErrorHandler.java#L42-L58), [DefaultErrorHandler.java · 31-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/DefaultErrorHandler.java#L31-L54)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Controlador | Entrada | `application/controller` | Recibe la petición HTTP, la escribe en el log y se la pasa al dominio |
| Datos de la petición | Aplicación | `application/data` | Declara los campos y sus validaciones, y los convierte al modelo del dominio |
| Servicio de dominio | Dominio | `domain/service` | Exige `X-RqUID`, pide el comercio y ordena publicar la notificación |
| Puerto | Dominio | `domain/port` | Interfaz con la que el código habla con el negocio (`api`) o con lo externo (`spi`) |
| Modelo | Dominio | `domain/model` | Los datos de la vinculación, del comercio y de la persona, y los enums |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa los puertos de salida: el cliente de Commerce Management y el de SNS |
| Manejador de excepciones | Infraestructura | `infraestructure/configuration/exception` | Convierte un error en la respuesta HTTP que recibe el cliente |
| Configuración | Infraestructura | `infraestructure/configuration` | Arranca la aplicación, crea el cliente de SNS, carga los mensajes y fija el tiempo de espera |

El detalle del endpoint por capa está en la tabla [Elementos](../api/vinculacion/notificar-vinculacion.md#elementos) de su página.
