---
title: API
summary: Resumen de los 17 endpoints HTTP y de las reglas comunes a todos.
---
# API

Esta sección describe los 17 endpoints HTTP del microservicio. Aquí están las reglas que comparten todos: cómo se llega al servicio, qué lo protege, qué cabeceras se leen siempre y qué errores puede devolver cualquier endpoint. Cada grupo de endpoints tiene su propia página con una ficha por endpoint.

Todo sale del código del commit `902170f8` (rama `develop`). Cada dato lleva un enlace al código que lo respalda.

## Cómo leer una ficha

Cada ficha empieza con un encabezado con el método y la ruta tal como aparecen en el código, por ejemplo `POST /v1/qr/branch-office/register`. Después tiene estas partes, siempre en el mismo orden:

| Parte | Qué encuentras |
|---|---|
| Qué hace | Una o dos líneas y quién lo llama. |
| Petición | Cabeceras, parámetros de ruta y de consulta, y campos del body, con un JSON de ejemplo. |
| Respuestas | La respuesta exitosa con su código y JSON de ejemplo, y una tabla de errores. |
| Recorrido interno | Un diagrama de secuencia desde el controlador hasta la base de datos o el servicio externo, y la lista de pasos con su evidencia. Si hay decisiones que cambian el camino, también un diagrama de flujo. |
| Efectos | Qué escribe en base de datos, qué llamadas externas hace y qué publica. |
| Evidencia | Enlaces al controlador, al handler y a los servicios principales. |

Los avisos **Por validar** marcan datos que el código no permite confirmar. Los JSON de ejemplo se arman a partir de las clases del código y usan valores ficticios.

## Ruta base

El servicio no define un prefijo propio. En la configuración no hay `context-path`, así que cada controlador declara la ruta completa, que siempre empieza por `/v1/qr` ([application.yml · 1-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L1-L17), [BranchController.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L22)).

Una petición pasa por tres saltos antes de llegar al código:

```mermaid
sequenceDiagram
  accTitle: Camino de una petición hasta el microservicio
  participant C as Cliente
  participant G as API Gateway
  participant A as Ambassador
  participant S as qr-api-svc
  C->>G: GET /v1/qr/transaction
  G->>A: GET /qr/v1/qr/transaction (VPC Link)
  A->>S: prefijo /qr/ hacia el servicio
  S-->>C: respuesta
```

1. **API Gateway.** El contrato `api-docs.json` publica rutas como `/v1/qr/transaction` y las envía a un host interno con el prefijo `/qr/` delante: `/qr/v1/qr/transaction` ([api-docs.json · 1213-1215](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L1213-L1215)). La ruta pública completa lleva además un `basePath` que se sustituye al desplegar ([api-docs.json · 8-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L8-L9)).
2. **Ambassador.** Un `Mapping` con prefijo `/qr/` envía esas peticiones al servicio `qr-api-svc`, igual en desarrollo, stage y producción ([mapping.yaml · 6-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/eks/eks-desarrollo/mapping.yaml#L6-L9), [mapping.yaml stage · 6-8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/eks/eks-stage/mapping.yaml#L6-L8), [mapping.yaml producción · 6-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/eks/eks-produccion/mapping.yaml#L6-L17)).
3. **Servicio.** `qr-api-svc` escucha en el puerto 80 y reenvía al 8080 del pod ([service.yaml · 9-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/eks/eks-desarrollo/service.yaml#L9-L15)).

| Quién | Ruta que ve | Ejemplo |
|---|---|---|
| Cliente del API Gateway | `/v1/qr/...` | `/v1/qr/transaction` |
| Ambassador | `/qr/v1/qr/...` | `/qr/v1/qr/transaction` |
| Código del servicio | `/v1/qr/...` | `/v1/qr/transaction` |

> **Por validar.** Que Ambassador quite el prefijo `/qr/` antes de llamar al servicio. Los `Mapping` no declaran `rewrite`, y ese comportamiento depende de la configuración por defecto de Ambassador, que no está en este repositorio.

> **Por validar.** La ruta de `useraval`. El API Gateway publica `/v1/useraval` y lo envía a `/qr/v1/useraval` ([api-docs.json · 687-698](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L687-L698), [api-docs.json · 806-808](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L806-L808)), pero el controlador escucha en `/v1/qr/useraval` ([UserAvalController.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L26)). Si Ambassador quita `/qr/`, la petición llega a `/v1/useraval`, que no existe en el código. Hay que confirmar si existe otra regla de enrutamiento o si esta ruta no funciona.

Dos rutas de `api-docs.json` no llegan a este servicio por HTTP: `POST /v1/qr` y `POST /v1/qr/transaction` escriben directamente en colas SQS ([api-docs.json · 184-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L184-L185), [api-docs.json · 1075-1076](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L1075-L1076)). El servicio las procesa como mensajes, no como endpoints; se describen en la sección de procesos asíncronos.

## Autenticación

El servicio no tiene seguridad propia. No incluye el módulo de seguridad de Micronaut entre sus dependencias ([build.gradle · 42-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L42-L59)) y ningún controlador declara reglas de acceso.

La protección está en el API Gateway. Las rutas de `api-docs.json` usan el autorizador `lambda-authorizer-request`, una Lambda de tipo `request` que recibe las cabeceras `Authorization` e `idtoken` ([api-docs.json · 2273-2285](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L2273-L2285)). Cada ruta lo declara en su bloque `security`, por ejemplo `GET /v1/qr` ([api-docs.json · 241-245](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L241-L245)).

Algunos handlers abren el `idtoken` para leer datos del usuario: lo descifran con AES y leen sus claims. Ese paso no comprueba la firma del token: `DecodeTokenService` solo lo interpreta con `JWTParser.parse` ([DecodeTokenService.java · 40-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecodeTokenService.java#L40-L47)).

Estos 8 endpoints están en `api-docs.json` y pasan por el autorizador: `GET /v1/qr`, `POST /v1/qr/physical`, `GET /v1/qr/useraval` (ver el aviso de la ruta), `GET /v1/qr/transaction`, `GET /v1/qr/transaction/motive`, `POST /v1/qr/error`, `POST /v1/qr/error/email` y `POST /v1/qr/revtx/email`.

> **Por validar.** Cómo se protegen los 9 endpoints que no están en `api-docs.json`: los cinco de `branch-office`, `POST /v1/qr/validate-keys`, `POST /v1/qr/validate-merchant`, `POST /v1/qr/ValidateCommerce` y `POST /v1/qr/register-keys`. El código no les pone ninguna protección y no hay contrato del API Gateway que los publique. Puede que solo se llamen dentro del clúster a través de Ambassador, que en producción acepta cualquier origen por CORS ([mapping.yaml producción · 10-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/eks/eks-produccion/mapping.yaml#L10-L16)).

## Cabeceras comunes

Estas cabeceras las leen varios endpoints o el servicio entero. Las de un solo endpoint se explican en su ficha.

| Cabecera | Quién la lee | Para qué | Evidencia |
|---|---|---|---|
| `x-amzn-requestid` | Todas las peticiones | Identificador de traza. Se guarda como `traceId` en el contexto de log mientras dura la petición. | [TraceIdFilter.java · 15-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L30) |
| `X-Request-ID` | Todas las peticiones | Traza alternativa. Se usa si no llega `x-amzn-requestid`; si no llega ninguna, el servicio genera un UUID. | [TraceIdFilter.java · 23-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L23-L25) |
| `Authorization` | API Gateway (autorizador) y `POST /v1/qr/physical` | Token de acceso del usuario. | [api-docs.json · 2282](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/api-docs.json#L2282), [RegisterQrPhysicalController.java · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrPhysicalController.java#L59) |
| `idtoken` | API Gateway (autorizador), `POST /v1/qr/error`, `POST /v1/qr/error/email`, `POST /v1/qr/revtx/email`, `POST /v1/qr/physical` | Token de identidad cifrado. El handler lo descifra y lee de él el comercio y el usuario. | [QrErrorController.java · 55-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L55-L57), [QrErrorHandler.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrErrorHandler.java#L57-L61) |
| `idcommerce` | `GET /v1/qr` y `GET /v1/qr/transaction` | Identificador del comercio que se consulta. | [RegisterQrController.java · 55-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L55-L58), [QrReturnStatusController.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrReturnStatusController.java#L55) |

> **Por validar.** El nombre exacto con el que `GET /v1/qr/transaction` lee el comercio. El controlador usa `@Header` sin nombre sobre el parámetro `idCommerce` ([QrReturnStatusController.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrReturnStatusController.java#L55)). Micronaut deriva el nombre de la cabecera a partir del parámetro, y el código no deja claro si espera `idCommerce` o `id-commerce`. El API Gateway envía `idCommerce`.

`api-docs.json` también declara la cabecera `accesstoken` en varias rutas, pero ningún controlador la lee.

## Errores comunes

Cuando un endpoint lanza una excepción, Micronaut busca su manejador en `application/handler/exception`. Casi todos responden con el mismo cuerpo, la clase `ErrorCode` ([ErrorCode.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/ErrorCode.java#L15-L23)):

```json
{
  "statusCode": "02",
  "message": "INVALID TOKEN"
}
```

`statusCode` es un código interno del servicio en texto, no el código HTTP.

| Excepción | HTTP | Cuándo ocurre | `statusCode` y `message` | Evidencia |
|---|---|---|---|---|
| `BranchProfileException` | 400 | No existe la sucursal que se quiere actualizar. | `"400"` y `"Branch profile not found"` | [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30), [BranchProfileState.java · 10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/BranchProfileState.java#L10) |
| `TokenInvalidException` | 400 | El token no se puede interpretar. | `"02"` y `"INVALID TOKEN"` | [TokenInvalidExceptionHandler.java · 26-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/TokenInvalidExceptionHandler.java#L26-L38), [DecodeTokenService.java · 22-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecodeTokenService.java#L22-L37) |
| `InvalidValueException` | 412 | Un valor no tiene el formato esperado. | `"02"` y el mensaje de la validación | [InvalidValueExceptionHandler.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/InvalidValueExceptionHandler.java#L26-L39), [ArgumentValidator.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/validation/ArgumentValidator.java#L26) |
| `RequiredValueException` | 412 | Falta un valor obligatorio. | `"03"`, `"07"`, `"08"` u otro del estado, y el mensaje de la validación | [RequiredValueExceptionHandler.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RequiredValueExceptionHandler.java#L26-L39), [ArgumentValidator.java · 39-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/validation/ArgumentValidator.java#L39-L63) |
| `ValueLengthException` | 412 | Un valor supera la longitud permitida. | `"04"` y el mensaje de la validación | [ValueLengthExceptionHandler.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/ValueLengthExceptionHandler.java#L26-L39), [ArgumentValidator.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/validation/ArgumentValidator.java#L33) |
| `RedisException` | 412 | No se puede conectar a la caché Redis. | `"01"` y el mensaje de la excepción | [RedisExceptionHandler.java · 26-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RedisExceptionHandler.java#L26-L38), [UserCacheLibrary.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserCacheLibrary.java#L42) |
| `PaymentAccountException` | 412 | Falla la consulta de la cuenta de pago. | `"01"` o `"02"` y el mensaje de la excepción | [PaymentAccountExceptionHandler.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/PaymentAccountExceptionHandler.java#L26-L39), [PaymentAccountService.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/PaymentAccountService.java#L40) |
| `QrRegisterStatusException` | 412 | Se consulta el estado de inscripción sin comercio. | `"01"` y `"INVALID COMMERCE ID"` | [QrRegisterStatusExceptionHandler.java · 25-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/QrRegisterStatusExceptionHandler.java#L25-L38), [RetrieveRegisterQrStatusService.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RetrieveRegisterQrStatusService.java#L38-L42) |
| `QrReturnStatusException` | 412 | Ningún código de este commit la lanza. | El código y el mensaje de su estado | [QrReturnStatusExceptionHandler.java · 25-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/QrReturnStatusExceptionHandler.java#L25-L38) |
| `CipherException` (del dominio) | 412 | Ningún código de este commit la lanza. Los handlers usan otra `CipherException`, la de la librería de cifrado. | El estado y el mensaje de la excepción | [CipherExceptionHandler.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L26-L39) |
| Cualquier otra excepción | 500 | Un error no previsto: fallo de DynamoDB, de un servicio externo, un dato nulo, etc. | Texto plano, no JSON: `Error, please wait a few minutes before you try again.` | [GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35) |

Algunos endpoints no lanzan excepción ante un error: arman ellos mismos la respuesta con un código dentro del cuerpo y responden HTTP 200 o eligen el código HTTP. Cada ficha lo indica.

> **Por validar.** Qué responde el servicio cuando el body no es un JSON válido o falta una cabecera marcada con `@Header`. Lo resuelve Micronaut antes de llegar al controlador, y no se puede confirmar desde el código si la respuesta la produce Micronaut o el manejador general de este servicio.

## Endpoints

| Método | Ruta en el código | Qué hace | Ficha |
|---|---|---|---|
| POST | `/v1/qr/branch-office/register` | Registra una sucursal en el proveedor y la guarda en DynamoDB. | [Sucursales](sucursales.md#post-v1qrbranch-officeregister) |
| GET | `/v1/qr/branch-office/{merchantId}` | Consulta una sucursal por su `merchantId`. | [Sucursales](sucursales.md#get-v1qrbranch-officemerchantid) |
| GET | `/v1/qr/branch-office/commerce/{commerceId}` | Lista las sucursales de un comercio. | [Sucursales](sucursales.md#get-v1qrbranch-officecommercecommerceid) |
| POST | `/v1/qr/branch-office/{merchantId}/name` | Cambia el nombre de una sucursal. | [Sucursales](sucursales.md#post-v1qrbranch-officemerchantidname) |
| POST | `/v1/qr/branch-office/{merchantId}/account` | Cambia la cuenta bancaria de una sucursal. | [Sucursales](sucursales.md#post-v1qrbranch-officemerchantidaccount) |
| GET | `/v1/qr` | Consulta el estado de inscripción del QR de un comercio. | [Inscripción y validaciones](inscripcion.md) |
| POST | `/v1/qr/validate-keys` | Pide las llaves al core y, si llegan, actualiza el registro del comercio. | [Inscripción y validaciones](inscripcion.md) |
| POST | `/v1/qr/validate-merchant` | Valida un comercio (merchant) contra el servicio externo. | [Inscripción y validaciones](inscripcion.md) |
| POST | `/v1/qr/ValidateCommerce` | Valida si un comercio ya existe. | [Inscripción y validaciones](inscripcion.md) |
| POST | `/v1/qr/register-keys` | Busca la cuenta del comercio y pide generar sus llaves. | [Inscripción y validaciones](inscripcion.md) |
| POST | `/v1/qr/physical` | Registra el QR físico de un comercio. | [Inscripción y validaciones](inscripcion.md) |
| POST | `/v1/qr/revtx/email` | Envía la notificación por correo de una devolución. | [Devoluciones](devoluciones.md) |
| GET | `/v1/qr/transaction` | Consulta el estado de las devoluciones de un comercio. | [Devoluciones](devoluciones.md) |
| GET | `/v1/qr/transaction/motive` | Lista los motivos de devolución. | [Devoluciones](devoluciones.md) |
| POST | `/v1/qr/error` | Guarda un error de QR del comercio. | [Errores y usuario](errores-y-usuario.md) |
| POST | `/v1/qr/error/email` | Envía por correo el aviso de un error de QR. | [Errores y usuario](errores-y-usuario.md) |
| GET | `/v1/qr/useraval` | Consulta un cliente en el banco y revisa si está bloqueado. | [Errores y usuario](errores-y-usuario.md) |

Las fichas de Inscripción, Devoluciones y Errores y usuario aún no están escritas. Cuando lo estén, esta tabla enlazará al ancla de cada ficha.

Evidencia de las rutas: [BranchController.java · 22-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L22-L64), [RegisterQrController.java · 32-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L32-L76), [ValidateQrController.java · 33-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L33-L88), [RegisterQrPhysicalController.java · 29-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrPhysicalController.java#L29-L65), [GiveBackTxController.java · 29-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/GiveBackTxController.java#L29-L69), [QrReturnStatusController.java · 25-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrReturnStatusController.java#L25-L57), [MotiveQrController.java · 25-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/MotiveQrController.java#L25-L57), [QrErrorController.java · 27-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L27-L67), [UserAvalController.java · 26-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L26-L76).
