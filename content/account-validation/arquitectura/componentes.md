---
title: Organización del código
summary: Cómo está ordenado el código de Account Validation en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Account Validation: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Account Validation
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    MAP["Mappers"]
    FAC["Factory de llamadas"]
    DAT["Clases de petición y respuesta"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    MOD["Modelos y validaciones"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PRV["Proveedores y clientes HTTP"]
    CFG["Propiedades y configuración"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| MAP
  HDL -->|"3. Usa el puerto de entrada"| PRT
  SVC -->|"4. Implementa y usa"| PRT
  SVC -->|"5. Usa"| MOD
  ADP -->|"6. Implementa"| PRT
  ADP -->|"7. Usa"| PRV
  SVC -.->|"8. Desviación"| DAT
  SVC -.->|"9. Desviación"| FAC
  SVC -.->|"10. Desviación"| PRV
  SVC -.->|"11. Desviación"| CFG
```

**Paso a paso del diagrama**

1. Cada controlador solo recibe la petición y le pasa los datos a su handler. [ValidateAccountController.java · 81-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L81-L88), [AccountValidateController.java · 25-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L25-L27)
2. Los handlers usan los mappers para validar la entrada y armar el modelo del dominio. [ValidateAccountHandler.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L38), [ValidateRetriesHandler.java · 30-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateRetriesHandler.java#L30-L33)
3. Dos handlers llaman al servicio por un puerto de entrada, una interfaz del dominio. El de intentos usa la clase del servicio. [ValidateAccountHandler.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L31), [AccountValidateHandler.java · 17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/AccountValidateHandler.java#L17), [ValidateRetriesHandler.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateRetriesHandler.java#L21)
4. Los servicios implementan los puertos de entrada y piden Redis y DALE por puertos de salida. [ValidateAccountService.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L27), [UserContextService.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UserContextService.java#L27-L31), [UnifiedDaleValidationService.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L27)
5. Los servicios trabajan con los modelos del dominio, que validan los datos al crearse. [AccountRequest.java · 36-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/customerproduct/AccountRequest.java#L36-L58)
6. Un adaptador de infraestructura implementa cada puerto de salida: la dependencia apunta hacia el dominio. [UserCacheAdapter.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/redis/portal/usercache/UserCacheAdapter.java#L19), [DepositDaleConsumer.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L32), [SHA256EncryptionLibrary.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L12)
7. El adaptador de Redis le pasa el trabajo a un proveedor, que usa la librería. [UserCacheAdapter.java · 32-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/redis/portal/usercache/UserCacheAdapter.java#L32-L35), [UserCacheImpl.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/portal/redis/usercache/impl/UserCacheImpl.java#L31-L39)
8. Los puertos y los servicios devuelven las clases de respuesta de `application/data`. Ver [Desviaciones del estilo](desviaciones.md). [ValidateAccountServicePort.java · 11-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/port/api/validateaccount/ValidateAccountServicePort.java#L11-L12)
9. Los servicios de validación usan la factory de `application/factory` para armar las llamadas a CSC y a DALE. [ValidateAccountService.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L34)
10. La validación con CSC usa directamente el cliente HTTP de infraestructura, no su puerto. [UnifiedCscValidationService.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L25)
11. Varios servicios leen sus propiedades directamente de `ParameterStoreValues`, que está en infraestructura. [ValidationRulesService.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L21)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md), el endpoint que usa más piezas.

```mermaid
flowchart TD
  accTitle: Capas del código de Account Validation
  accDescr: El recorrido de una validación desde el filtro hasta los sistemas externos y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtros de sesión y de traza"]
  CTL["Controlador"]
  HDL["Handler"]
  SVC["Servicio de validación"]
  REG["Reglas de intentos"]
  UNI["Validación con CSC o con DALE"]
  FAC["Factory de llamadas"]
  PRV["Cliente HTTP"]
  EXT["Externos: Redis, DynamoDB,<br/>CSC y DALE"]
  TOK["Servicio del token de respuesta"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. Con el usuario del token"| CTL
  CTL -->|"3. Pasa los datos"| HDL
  HDL -->|"4. Valida y arma el modelo"| SVC
  SVC -->|"5. Lee el usuario y los intentos"| REG
  SVC -->|"6. Arma la llamada"| FAC
  SVC -->|"7. Valida"| UNI
  UNI -->|"8. Llama"| PRV
  PRV -->|"9. HTTP"| EXT
  UNI -->|"10. Firma el token"| TOK
  HDL -.->|"11. Lanza un error"| EXC
  EXC -.->|"12. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado y por el filtro de traza propio. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). [TraceIdFilter.java · 14-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/TraceIdFilter.java#L14-L35)
2. El filtro de sesión descifra `idtoken` y deja en la petición el usuario y el comercio del token.
3. El controlador recibe las cabeceras y el body y se los pasa al handler. [ValidateAccountController.java · 81-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L81-L88)
4. El handler valida el body con el mapper, revisa `x-load-type`, resuelve `x-request-id` y llama al servicio. [ValidateAccountHandler.java · 33-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L33-L52)
5. El servicio lee el usuario en Redis y pregunta a las reglas si el comercio está bloqueado. [ValidateAccountService.java · 50-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L50-L54), [ValidationRulesService.java · 23-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L29)
6. Arma la llamada con la factory: URL y cabeceras de CSC o de DALE. [ValidateAccountService.java · 81-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L81-L112)
7. Pasa la llamada a la validación con CSC o con DALE, según el banco. [ValidateAccountService.java · 56-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L56-L58)
8. La validación llama al cliente HTTP. [UnifiedCscValidationService.java · 36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L36), [UnifiedDaleValidationService.java · 53-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L53-L56)
9. El cliente hace la llamada a CSC o a DALE. La librería lee y escribe en DynamoDB. [CscLowLevelClient.java · 50-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L50-L104), [DepositDaleConsumer.java · 49-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L49-L106)
10. Si la cuenta existe, el servicio del token firma un JWT con la cuenta; si no, las reglas suman un intento. [ResponseTokenService.java · 30-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ResponseTokenService.java#L30-L39), [ValidationRulesService.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L31-L37)
11. Si el mapper rechaza el body, lanza una excepción. Los errores del servicio no salen: el servicio los convierte en un `stateCode`. [ValidateAccountMapper.java · 21-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/mapper/ValidateAccountMapper.java#L21-L28), [ValidateAccountService.java · 60-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L60-L66)
12. El manejador de esa excepción responde HTTP 200 con el `stateCode` `4100`. [RequiredValueExceptionHandler.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L26-L33)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro de sesión | Entrada (librería) | Dentro de `dale-portal-lib-encryption-utilities` | Descifra `idtoken` y guarda el usuario y el comercio en la petición (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Filtro de traza | Infraestructura | `infrastructure/configuration/events` | Pone un `traceId` en el contexto del log y registra el evento de la validación |
| Controladores | Entrada | `infrastructure/entry/points/controller` | Reciben la petición HTTP y se la pasan al handler |
| Handlers | Aplicación | `application/handler` | Validan la entrada, completan datos que faltan y llaman al servicio |
| Mappers | Aplicación | `application/mapper` | Revisan el body y el producto, y arman el modelo del dominio |
| Factory de llamadas | Aplicación | `application/factory` | Arma la URL y las cabeceras de CSC y de DALE, con el token de acceso |
| Servicios de dominio | Dominio | `domain/service` | Deciden el camino, ejecutan la validación, cuentan los intentos y firman el token |
| Puertos | Dominio | `domain/port` | Interfaces con las que se entra al dominio y con las que el dominio habla con Redis, DALE y el cifrado |
| Adaptadores | Infraestructura | `infrastructure/adapter` | Implementan los puertos de Redis, DALE y SHA-256 |
| Proveedores | Infraestructura | `infrastructure/provider` | El cliente HTTP de CSC, los tokens de acceso y el acceso a la librería de Redis |
| Configuración | Infraestructura | `infrastructure/configuration` | Las propiedades de Parameter Store, los clientes HTTP, los certificados y el tiempo de espera |
| Manejador de excepciones | Dominio (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `domain/exception/handler` | Convierte la `RequiredValueException` en `4100` |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.
