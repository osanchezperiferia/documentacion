---
title: Organización del código
summary: Cómo está ordenado el código de Product Transactions en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Product Transactions: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Product Transactions
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controlador"]
  end
  subgraph APP["Aplicación"]
    HDL["Handler"]
    VAL["Validadores y mappers"]
    DAT["Clases de la respuesta"]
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
  HDL -->|"2. Usa"| VAL
  HDL -->|"3. Usa el puerto de entrada"| PRT
  SVC -->|"4. Implementa y usa"| PRT
  SVC -->|"5. Usa"| MOD
  ADP -->|"6. Implementa"| PRT
  ADP -->|"7. Usa"| PRV
  SVC -.->|"8. Desviación"| DAT
  SVC -.->|"9. Desviación"| VAL
```

**Paso a paso del diagrama**

1. El controlador solo recibe la petición y le pasa los datos al handler. [ProductTransactionsController.java · 76-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L76-L90)
2. El handler valida las cabeceras y los parámetros, y arma el modelo de entrada con el mapper. [ProductTransactionsHandler.java · 48-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/handler/ProductTransactionsHandler.java#L48-L66)
3. El handler llama al servicio por el puerto de entrada, una interfaz del dominio. [ProductTransactionsHandler.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/handler/ProductTransactionsHandler.java#L56), [ProductTransactionServicePort.java · 15-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/port/api/ProductTransactionServicePort.java#L15-L18)
4. El servicio implementa el puerto de entrada y pide lo externo por los puertos de salida. [ProductTransactionService.java · 44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L44), [ProductTransactionService.java · 48-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L48-L56)
5. El servicio trabaja con los modelos del dominio. [ProductTransactionService.java · 89-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L89-L116)
6. Un adaptador de infraestructura implementa cada puerto de salida: la dependencia apunta hacia el dominio. [ProductTransactionAdapter.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductTransactionAdapter.java#L18), [UserCacheAdapter.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L20)
7. El adaptador le pasa el trabajo a un proveedor, que hace la llamada HTTP o usa la librería. [ProductTransactionAdapter.java · 26-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductTransactionAdapter.java#L26-L30), [ProductTransactionIntegrationImpl.java · 26-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/impl/ProductTransactionIntegrationImpl.java#L26-L30)
8. El puerto de entrada, el servicio y el mapper de la respuesta usan las clases de respuesta de `application/data`. Ver [Desviaciones del estilo](desviaciones.md). [ProductTransactionServicePort.java · 11-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/port/api/ProductTransactionServicePort.java#L11-L12)
9. El servicio usa una factory y un validador de `application/`. Ver [Desviaciones del estilo](desviaciones.md). [ProductTransactionService.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L11), [ProductTransactionService.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L18)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md), el único endpoint.

```mermaid
flowchart TD
  accTitle: Capas del código de Product Transactions
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  HDL["Handler"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  PRV["Proveedor"]
  EXT["Externos: ATH, selección de cuenta,<br/>Redis, DynamoDB y SQS"]
  MAP["Mapper de la respuesta"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Con el usuario del token"| CTL
  CTL -->|"3. Pasa los datos"| HDL
  HDL -->|"4. Valida y arma el modelo"| SVC
  SVC -->|"5. Usa la interfaz"| PRT
  PRT -->|"6. Lo implementa"| ADP
  ADP -->|"7. Pasa la llamada"| PRV
  PRV -->|"8. HTTP, Redis, DynamoDB o SQS"| EXT
  SVC -->|"9. Arma la respuesta"| MAP
  HDL -.->|"10. Lanza un error"| EXC
  EXC -.->|"11. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión).
2. El filtro descifra `idtoken` y deja en la petición el usuario del token, que después lee el servicio. [ProductTransactionService.java · 268-274](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L268-L274)
3. El controlador recibe los parámetros y las cabeceras y se los pasa al handler. [ProductTransactionsController.java · 76-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L76-L90)
4. El handler valida las cabeceras y los parámetros, arma el modelo y llama al servicio. [ProductTransactionsHandler.java · 48-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/handler/ProductTransactionsHandler.java#L48-L66)
5. El servicio pide lo externo por los puertos de salida. [ProductTransactionService.java · 95-111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L95-L111)
6. Un adaptador implementa cada puerto. [CommerceProfileAdapter.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/CommerceProfileAdapter.java#L22)
7. El adaptador pasa la llamada al proveedor y convierte su resultado al modelo del dominio. [CommerceProfileAdapter.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/CommerceProfileAdapter.java#L34-L42)
8. El proveedor habla con lo externo: por HTTP, o por las librerías de Redis y de analítica. [ATHLowLevelClient.java · 47-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L47-L72), [CommerceProfileImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L27-L31)
9. Con la respuesta de ATH, el mapper arma la respuesta y cifra el teléfono y el correo del pagador. [ResponseMapper.java · 50-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L50-L68)
10. Si el handler rechaza una cabecera o un parámetro, lanza una excepción. Los errores del servicio no salen: el servicio los convierte en un `stateCode`. [HeaderValidator.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L30-L42), [ProductTransactionService.java · 118-153](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L118-L153)
11. El manejador de esa excepción responde HTTP 200 con el `stateCode` del error. [RequiredValueExceptionHandler.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/exception/handler/RequiredValueExceptionHandler.java#L29-L36)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken` y guarda el usuario y el comercio en la petición (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controlador | Entrada (en un paquete de aplicación: ver [Desviaciones del estilo](desviaciones.md)) | `application/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handler | Aplicación | `application/handler` | Valida las cabeceras y los parámetros, arma el modelo y llama al servicio |
| Validadores y mappers | Aplicación | `application/validator`, `application/mapper` | Revisan las cabeceras y el banco, y arman los modelos de entrada y de la cuenta |
| Servicio de dominio | Dominio | `domain/service` | Ejecuta la consulta, decide el `stateCode` y envía la analítica |
| Mapper de la respuesta | Dominio | `domain/mapper` | Traduce el producto para ATH y convierte la respuesta de ATH en la del servicio |
| Puerto | Dominio | `domain/port/api`, `domain/port/spi` | Interfaces con las que se entra al dominio y con las que el dominio habla con lo externo |
| Adaptador | Infraestructura | `infrastructure/adapter` | Implementa los puertos de salida y convierte los datos de las librerías en modelos del dominio |
| Proveedor | Infraestructura | `infrastructure/provider` | Los clientes HTTP de ATH y de selección de cuenta, y el acceso a las librerías de Redis |
| Manejador de excepciones | Aplicación y Dominio (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `application/exception/handler`, `domain/exception/handler` | Convierte un error en la respuesta que recibe el cliente. La Salida del endpoint dice cuáles actúan |

El detalle del endpoint por capa está en la tabla Elementos de su página.
