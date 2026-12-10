---
title: Organización del código
summary: Cómo está ordenado el código de QR Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de QR Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de QR Management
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
  FAC -.->|"10. Desviación"| ADP
```

**Paso a paso del diagrama**

1. Los controladores solo reciben la petición y le pasan el trabajo a un handler. [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)
2. Los listeners solo reciben el mensaje de la cola y le pasan el trabajo a un handler. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53)
3. El handler pide a las factories las cabeceras y los bodies. [RegisterBranchHandler.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L32-L36)
4. El handler llama a un servicio de dominio. [RegisterBranchService.java · 17-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L17-L21)
5. Algunos handlers llaman al puerto directamente, sin servicio de dominio. [UpdateBranchNameByMerchantIdHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L25-L27)
6. El servicio de dominio pide lo externo a través de un puerto, una interfaz del dominio. [RegisterBranchConsumer.java · 7-10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/consumer/RegisterBranchConsumer.java#L7-L10)
7. El servicio de dominio trabaja con los modelos del dominio. [RegisterBranchService.java · 3-5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L3-L5), [RegisterBranchService.java · 18-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L18-L20)
8. Un adaptador de infraestructura implementa el puerto: la dependencia apunta hacia el dominio. [RegisterBranchConsumerHttp.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L33), [BranchProfileDynamoRepository.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L21)
9. Algunos servicios y puertos del dominio importan clases de infraestructura, como las filas de DynamoDB. [QrTraceRegisterService.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L13). Todas están en [Desviaciones del estilo](desviaciones.md).
10. Seis factories leen propiedades de clases de infraestructura. [RegisterBranchHeadersFactory.java · 6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchHeadersFactory.java#L6). Ver [Desviaciones del estilo](desviaciones.md).

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Registrar sucursal](../api/sucursales/registrar.md) y, donde ese endpoint no pasa, [Actualizar nombre de sucursal](../api/sucursales/actualizar-nombre.md) y la [Inscripción del QR](../procesos/inscripcion-qr.md).

```mermaid
flowchart TD
  accTitle: Capas del código de QR Management
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro"]
  CTL["Controlador"]
  LIS["Listener de cola"]
  HDL["Handler"]
  FAC["Factory"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  EXT["Externos: servicios HTTP,<br/>DynamoDB, Redis y SQS"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Con traceId"| CTL
  CTL -->|"3. Pasa los datos"| HDL
  LIS -->|"4. Pasa el mensaje"| HDL
  HDL -->|"5. Arma cabeceras y bodies"| FAC
  HDL -->|"6. Lógica de negocio"| SVC
  SVC -->|"7. Usa la interfaz"| PRT
  HDL -->|"8. Sin servicio de dominio"| PRT
  PRT -->|"9. Lo implementa"| ADP
  ADP -->|"10. HTTP, DynamoDB, Redis o SQS"| EXT
  HDL -.->|"11. Lanza un error"| EXC
  EXC -.->|"12. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro. [TraceIdFilter.java · 15-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L21)
2. El filtro toma el `traceId` de `x-amzn-requestid` o de `X-Request-ID` y lo deja disponible para el log mientras dura la petición. Ver [Trazabilidad](../api/index.md#trazabilidad). [TraceIdFilter.java · 23-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L23-L29)
3. El controlador recibe la petición y se la pasa al handler. [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)
4. En los procesos, el listener recibe el mensaje y se lo pasa al handler, sin filtro ni controlador. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53)
5. El handler pide a las factories las cabeceras y el body para el servicio externo. [RegisterBranchHandler.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L32-L36)
6. El handler llama al servicio de dominio. [RegisterBranchService.java · 17-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L17-L21)
7. El servicio de dominio llama al puerto, una interfaz del dominio. [RegisterBranchConsumer.java · 7-10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/consumer/RegisterBranchConsumer.java#L7-L10)
8. Algunos handlers llaman al puerto directamente, sin servicio de dominio. [UpdateBranchNameByMerchantIdHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L25-L27)
9. Un adaptador implementa el puerto. [RegisterBranchConsumerHttp.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L33)
10. El adaptador habla con lo externo. [RegisterBranchConsumerHttp.java · 39-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L39-L64)
11. Si algo falla, el handler o el dominio lanzan una excepción. [UpdateBranchNameByMerchantIdHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L25-L27)
12. El manejador de esa excepción la convierte en la respuesta HTTP que recibe el cliente. [BranchProfileExceptionHandler.java · 16-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L16-L30)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada | `infraestructure/configuration/events` | Marca la petición con su `traceId` (ver [Trazabilidad](../api/index.md#trazabilidad)) |
| Controlador | Entrada | `infraestructure/entry/points/controller` | Recibe la petición HTTP y se la pasa al handler |
| Listener | Entrada | `infraestructure/adapter/queue` | Recibe un mensaje de una cola de SQS y se lo pasa al handler. Ver [Procesos asíncronos](../procesos/index.md) |
| Handler | Aplicación | `application/handler` | Ejecuta el caso de uso: arma los datos, llama al dominio o al repositorio y decide la respuesta |
| Factory | Aplicación | `application/factory` | Arma cabeceras, bodies, filas y respuestas a partir de otros datos |
| Servicio de dominio | Dominio | `domain/service` | Lógica de negocio, como validar la entrada. No todos los casos de uso pasan por esta capa |
| Puerto | Dominio | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa los puertos: los clientes HTTP de servicios externos, el acceso a las tablas de DynamoDB y a Redis, el descifrado de tokens y el envío de notificaciones a la cola de SQS |
| Manejador de excepciones | Aplicación (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `application/handler/exception` | Convierte un error en la respuesta HTTP que recibe el cliente. Hay uno por tipo de error, y cada página de endpoint dice en su Salida qué respuestas producen |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
