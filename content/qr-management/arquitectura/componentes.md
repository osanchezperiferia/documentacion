---
title: Componentes (C4, nivel 3)
summary: Cómo está ordenado por capas el código de QR Management y en qué orden las recorre una petición.
---
# Componentes (C4, nivel 3)

Cómo está ordenado el código de QR Management y por qué capas pasa una petición HTTP o un mensaje de cola.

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

| Capa | Carpeta | Qué hace |
|---|---|---|
| Filtro | `infraestructure/configuration/events` | Marca la petición con su `traceId` (ver [Trazabilidad](../api/index.md#trazabilidad)) |
| Controlador | `infraestructure/entry/points/controller` | Recibe la petición HTTP y se la pasa al handler |
| Listener | `infraestructure/adapter/queue` | Recibe un mensaje de una cola de SQS y se lo pasa al handler. Ver [Procesos asíncronos](../procesos/index.md) |
| Handler | `application/handler` | Ejecuta el caso de uso: arma los datos, llama al dominio o al repositorio y decide la respuesta |
| Factory | `application/factory` | Arma cabeceras, bodies, filas y respuestas a partir de otros datos |
| Servicio de dominio | `domain/service` | Lógica de negocio, como validar la entrada. No todos los casos de uso pasan por esta capa |
| Puerto | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | `infraestructure/adapter` | Implementa los puertos: los clientes HTTP de servicios externos, el acceso a las tablas de DynamoDB y a Redis, el descifrado de tokens y el envío de notificaciones a la cola de SQS |
| Manejador de excepciones | `application/handler/exception` | Convierte un error en la respuesta HTTP que recibe el cliente. Hay uno por tipo de error, y cada página de endpoint dice en su Salida qué respuestas producen |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
