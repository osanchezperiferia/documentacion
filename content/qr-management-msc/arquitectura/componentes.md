---
title: Organización del código
summary: Cómo está ordenado el código de QR Management MSC en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de QR Management MSC: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de QR Management MSC
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
    LIS["Listener de la cola"]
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
  SVC -->|"5. Usa"| PRT
  SVC -->|"6. Usa"| MOD
  ADP -->|"7. Implementa"| PRT
  SVC -.->|"8. Desviación"| ADP
  FAC -.->|"9. Desviación"| ADP
```

**Paso a paso del diagrama**

1. Los controladores solo reciben la petición y le pasan el trabajo a un handler. [GenerationQrController.java · 65-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L65-L70)
2. El listener solo recibe el mensaje de la cola y le pasa el trabajo a un handler. [QrGenerationListener.java · 51-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L51-L76)
3. El handler pide a las factories las cabeceras y los bodies. [GenerateQrCodeHandler.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L25-L26)
4. El handler llama a un servicio de dominio. [GenerateQrCodeHandler.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L28)
5. El servicio de dominio pide lo externo a través de un puerto, una interfaz del dominio. [QrGenerationService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrGenerationService.java#L30-L34), [QrGenerationConsumer.java](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/consumer/QrGenerationConsumer.java)
6. El servicio de dominio trabaja con los modelos del dominio. [QrTraceGenerationService.java · 31-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L31-L45)
7. Un adaptador de infraestructura implementa el puerto: la dependencia apunta hacia el dominio. [AthQrGenerationConsumer.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L40), [QrTraceGenerationRepositoryDynamodb.java · 18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/repository/dynamodb/QrTraceGenerationRepositoryDynamodb.java#L18)
8. Un servicio y un puerto del dominio importan la fila de DynamoDB, que es de infraestructura. [QrTraceGenerationService.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L13). Todas están en [Desviaciones del estilo](desviaciones.md).
9. Una factory lee propiedades de una clase de infraestructura. [QrRequestHeadersFactory.java · 15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L15). Ver [Desviaciones del estilo](desviaciones.md).

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Generar QR](../api/generacion-qr/generar.md) y, donde ese endpoint no pasa, la [Generación de QR](../procesos/generacion-qr.md) por cola.

```mermaid
flowchart TD
  accTitle: Capas del código de QR Management MSC
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro"]
  CTL["Controlador"]
  LIS["Listener de la cola"]
  HDL["Handler"]
  FAC["Factory"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  EXT["Servicio externo, tabla o cola"]
  EXC["Manejador de excepciones"]
  CLI -->|"1"| FIL
  FIL -->|"2"| CTL
  LIS -->|"3"| HDL
  CTL -->|"4"| HDL
  HDL -->|"5"| FAC
  HDL -->|"6"| SVC
  SVC -->|"7"| PRT
  PRT -->|"8"| ADP
  ADP -->|"9"| EXT
  CTL -.->|"10. Si hay excepción"| EXC
```

**Paso a paso del diagrama**

1. Toda petición HTTP pasa primero por el filtro del `traceId`. [TraceIdFilter.java · 14-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L14-L30)
2. El filtro deja seguir la petición al controlador. [TraceIdFilter.java · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L26-L28)
3. El listener no pasa por el filtro: crea su propio `traceId` y llama al handler. [QrGenerationListener.java · 53-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L53-L76)
4. El controlador llama al handler. [GenerationQrController.java · 67-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L67-L70)
5. El handler arma el body y las cabeceras con factories. [GenerateQrCodeHandler.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L25-L26)
6. El handler llama al servicio de dominio. [GenerateQrCodeHandler.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L28)
7. El servicio llama al puerto. [QrGenerationService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrGenerationService.java#L30-L34)
8. El adaptador implementa el puerto. [AthQrGenerationConsumer.java · 40-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L40-L48)
9. El adaptador hace la llamada HTTP. [AthQrGenerationConsumer.java · 53-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L53-L59)
10. Si algo lanza una excepción, la responde el manejador de su tipo o el general. Solo aplica a peticiones HTTP. [GeneralExceptionHandler.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L19-L31)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada | `infraestructure/configuration/events` | Toma o genera el `traceId` de cada petición HTTP |
| Controlador | Entrada | `infraestructure/entry/points/controller` | Recibe la petición HTTP y llama al handler |
| Listener | Entrada | `infraestructure/adapter/queue` | Recibe el mensaje de la cola y llama al handler |
| Handler | Aplicación | `application/handler` | Ejecuta el caso de uso paso a paso |
| Factory | Aplicación | `application/factory` | Arma cabeceras, bodies, trazas y mensajes |
| Manejador de excepciones | Aplicación | `application/handler/exception` | Convierte una excepción en una respuesta HTTP |
| Servicio de dominio | Dominio | `domain/service` | Aplica la regla y llama al puerto |
| Puerto | Dominio | `domain/port` | Interfaz con la que el dominio pide algo al exterior |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa el puerto con HTTP, DynamoDB, Redis, S3, SQS o una librería |
| Configuración | Infraestructura | `infraestructure/configuration` | Crea los clientes de AWS y HTTP y fija sus tiempos |
