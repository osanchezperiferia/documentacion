---
title: Organización del código
summary: Cómo está ordenado el código de Payment Methods en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Payment Methods: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Payment Methods
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controlador"]
  end
  subgraph APP["Aplicación"]
    HDL["Handler"]
    DAT["Clases de la respuesta"]
  end
  subgraph DOM["Dominio"]
    PRT["Puertos (interfaces)"]
    SVC["Servicio de dominio"]
    MOD["Modelos"]
    UTL["Utilidad que guarda la copia"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Proveedores"]
  end
  LIB["Librería interna de DynamoDB"]
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa el puerto de entrada"| PRT
  SVC -->|"3. Implementa y usa"| PRT
  SVC -->|"4. Usa"| MOD
  SVC -->|"5. Usa"| UTL
  ADP -->|"6. Implementa"| PRT
  ADP -->|"7. Usa"| PRV
  SVC -.->|"8. Desviación"| DAT
  UTL -.->|"9. Desviación"| LIB
```

**Paso a paso del diagrama**

1. El controlador solo recibe la petición y le pasa el `idtoken` al handler. [PaymentMethodController.java · 85-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L85-L90)
2. El handler llama al servicio por el puerto de entrada, una interfaz del dominio. [PaymentMethodHandler.java · 28-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/handler/PaymentMethodHandler.java#L28-L31), [PaymentMethodServicePort.java · 15-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/port/api/PaymentMethodServicePort.java#L15-L18)
3. El servicio implementa el puerto de entrada y pide la lista por un puerto de salida. [PaymentMethodService.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L34-L36), [PSPaymentMethodsIntegrationPort.java · 14-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/port/spi/PSPaymentMethodsIntegrationPort.java#L14-L19)
4. El servicio trabaja con los modelos del dominio, `PaymentMethods` y `PaymentMethodInformation`. [PaymentMethodService.java · 90-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L90-L101), [PaymentMethods.java · 24-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/model/PaymentMethods.java#L24-L28)
5. El servicio le pide a `CommonUtil` que guarde la copia de la respuesta. [PaymentMethodService.java · 108-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L108-L118)
6. Un adaptador de infraestructura implementa cada puerto de salida: la dependencia apunta hacia el dominio. [PSPaymentMethodsAdapter.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L26)
7. El adaptador le pasa el trabajo a un proveedor, que lee el parámetro. [PSPaymentMethodsAdapter.java · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L39-L42), [PSPaymentMethodsProviderImpl.java · 29-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L29-L41)
8. El puerto de entrada y el servicio usan las clases de respuesta de `application/data`. Ver [Desviaciones del estilo](desviaciones.md). [PaymentMethodServicePort.java · 11-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/port/api/PaymentMethodServicePort.java#L11-L12), [PaymentMethodService.java · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L12-L14)
9. `CommonUtil`, que está en el dominio, usa directo la librería que escribe en DynamoDB. Ver [Desviaciones del estilo](desviaciones.md). [CommonUtil.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L11), [CommonUtil.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L31)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Listar medios de pago](../api/medios-de-pago/listar.md), el único endpoint.

```mermaid
flowchart TD
  accTitle: Capas del código de Payment Methods
  accDescr: El recorrido de una petición desde el filtro hasta AWS y los manejadores de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  PRV["Proveedor"]
  PST["Parameter Store"]
  UTL["CommonUtil"]
  DDB["DynamoDB"]
  EXC["Manejadores de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Deja seguir"| CTL
  CTL -->|"3. Pasa el idtoken"| HDL
  HDL -->|"4. Llama al servicio"| SVC
  SVC -->|"5. Usa la interfaz"| PRT
  PRT -->|"6. Lo implementa"| ADP
  ADP -->|"7. Pide el parámetro"| PRV
  PRV -->|"8. Lee la lista"| PST
  SVC -->|"9. Guarda la copia"| UTL
  UTL -->|"10. Escribe"| DDB
  CTL -.->|"11. Falta idtoken"| EXC
  SVC -.->|"12. Lanza un error"| EXC
  EXC -.->|"13. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de seguridad. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
2. Si `idtoken` no viene, viene vacío o se descifra bien, el filtro deja seguir la petición. `SessionFilter.class` en `commons-dale-security-1.0.1.jar`
3. El controlador exige la cabecera `idtoken` y la pasa al handler. [PaymentMethodController.java · 85-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L85-L90)
4. El handler llama al servicio sin validar nada más. [PaymentMethodHandler.java · 28-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/handler/PaymentMethodHandler.java#L28-L31)
5. El servicio pide la lista por el puerto de salida. No usa el `idtoken` que recibe. [PaymentMethodService.java · 50-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L50-L60), [PaymentMethodService.java · 103-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L103-L106)
6. `PSPaymentMethodsAdapter` implementa ese puerto. [PSPaymentMethodsAdapter.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L26)
7. El adaptador pide el texto al proveedor y lo convierte en una lista. [PSPaymentMethodsAdapter.java · 35-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L35-L57)
8. El proveedor arma la ruta del parámetro y lo lee descifrado. [PSPaymentMethodsProviderImpl.java · 29-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L29-L41), [AwsConfiguration.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L34-L40)
9. Con la lista, el servicio arma la respuesta y pide guardar la copia. [PaymentMethodService.java · 62-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L62-L80)
10. La librería interna escribe la fila en la tabla de datos volátiles. [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46)
11. Si falta `idtoken`, un manejador responde HTTP 200 con `4100`. [UnsatisfiedHeaderRouteExceptionHandler.java · 28-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/UnsatisfiedHeaderRouteExceptionHandler.java#L28-L36)
12. Un error al guardar la copia sale del servicio como `GlobalException`. Los errores al leer la lista no: ver [Errores que no se convierten en stateCode](../api/medios-de-pago/listar.md#errores-que-no-se-convierten-en-statecode). [PaymentMethodService.java · 52-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L52-L57)
13. El manejador de `GlobalException` responde HTTP 200 con el `stateCode` del error. [GlobalExceptionHandler.java · 32-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L32-L72)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `commons-dale-security` | Descifra `idtoken` y guarda el usuario y el comercio en la petición (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controlador | Entrada (en un paquete de aplicación: ver [Desviaciones del estilo](desviaciones.md)) | `application/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handler | Aplicación | `application/handler` | Llama al servicio por el puerto de entrada |
| Clases de la respuesta | Aplicación | `application/data` | Dan la forma del JSON que recibe el cliente |
| Servicio de dominio | Dominio | `domain/service` | Pide la lista, arma la respuesta, guarda la copia y decide el `stateCode` |
| Utilidades | Dominio | `domain/util` | `CommonUtil` guarda la copia en DynamoDB con la librería interna |
| Puerto | Dominio | `domain/port/api`, `domain/port/spi` | Interfaces con las que se entra al dominio y con las que el dominio habla con lo externo |
| Adaptador | Infraestructura | `infrastructure/adapter` | Implementa los puertos de salida y convierte el texto del parámetro en una lista |
| Proveedor | Infraestructura | `infrastructure/provider` | Lee el parámetro. También están aquí los dos clientes HTTP que hoy no se usan |
| Manejador de excepciones | Dominio (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `domain/exception/handler` | Convierte un error en la respuesta que recibe el cliente |

El detalle del endpoint por capa está en la tabla [Elementos](../api/medios-de-pago/listar.md#elementos) de su página.
