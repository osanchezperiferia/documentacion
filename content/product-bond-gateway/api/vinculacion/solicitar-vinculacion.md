---
title: Solicitar vinculación
summary: Valida y guarda la solicitud de un comercio para vincularse a un producto del modelo Gateway, y después pide el producto, envía dos correos y deja la analítica.
---
# Solicitar vinculación

Recibe el formulario con el que un comercio pide vincularse a un producto del modelo Gateway. Valida los datos y guarda la solicitud, y el contacto adicional si llega, una sola vez por comercio. Si se guardó, responde enseguida y, en segundo plano, pide el producto en estado `Solicitado`, envía un correo al banco y otro al comercio y deja un evento de analítica.

`POST /bond`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatoria | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. De él salen el comercio (`custom:commerce`) y el nombre, el apellido y el correo del usuario para los correos. Sin él, la solicitud responde `4106` |
| `Application` | Texto | Sí | Aplicación que llama. Tiene que ser igual a uno de los valores de `validate-header.application`, separados por comas; si no, responde `4100`. También va en mayúsculas a `audit.application` de la analítica |
| `x-request-id` | Texto | No | Identificador de la petición. Se reenvía como `RequestId` al servicio de productos y como `audit.requestId` a la analítica. Sin él, la solicitud se guarda y responde `2000`, pero el producto no se registra |
| `Content-Type` | Texto | Sí | `application/json` |

Micronaut no exige ninguna de las tres cabeceras propias: el controlador las lee de la petición y no las declara como parámetros. Lo que pasa si falta cada una está en la tabla y en [Salida](#salida). [HeaderConstant.java · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/HeaderConstant.java#L13-L15), [HeadersMapper.java · 30-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L30-L37), [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39), [ProductManagementLowLevelClient.java · 73-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L73-L79)

No lleva parámetros de ruta ni de consulta.

### Body

El body es un objeto con un solo campo, `data`, que lleva la solicitud. [GenericDataRequest.java · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataRequest.java#L20-L22), [ProductBondController.java · 57-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L57-L61)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `data` | Objeto | Sí | La solicitud. Si llega nulo, la petición falla con HTTP 500 |
| `data.personType` | Texto | Sí | Tipo de persona. Solo `PJ` cambia las reglas del documento; cualquier otro valor no vacío se acepta y no se guarda |
| `data.documentType` | Texto | Solo con `PJ` | Tipo de documento de la empresa. Con `PJ` tiene que ser `NIT`. Con otro `personType` tiene que llegar nulo, vacío o solo con espacios |
| `data.documentNumber` | Texto | Solo con `PJ` | Número del NIT. Con otro `personType` tiene que llegar nulo, vacío o solo con espacios |
| `data.documentCV` | Texto | Solo con `PJ` | Dígito de verificación del NIT. Con otro `personType` tiene que llegar nulo, vacío o solo con espacios. Se guarda como `verificationDigit` |
| `data.product` | Texto | Sí | Producto que pide el comercio: `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` o `MicrositioCerrado`, con esas mayúsculas |
| `data.accountEntity` | Texto | Sí | Banco elegido: `BAVV`, `BBOG`, `BOCC` o `BPOP` |
| `data.economicActivityMain` | Texto | Sí | Actividad económica principal, texto libre |
| `data.paymentMethods` | Lista de textos | Sí | Medios de pago, al menos uno: cada uno tiene que ser `Efectivo`, `PSE` o `TC` |
| `data.averageSales` | Texto | Sí | Ventas promedio anuales, texto libre |
| `data.informationContactData` | Objeto | No | Contacto adicional. Si llega, todos sus campos son obligatorios |
| `data.informationContactData.documentType` | Texto | Sí, si llega el contacto | `CC`, `CE` o `PP` |
| `data.informationContactData.documentNumber` | Texto | Sí, si llega el contacto | Número de documento del contacto |
| `data.informationContactData.firstName` | Texto | Sí, si llega el contacto | Nombre del contacto |
| `data.informationContactData.lastName` | Texto | Sí, si llega el contacto | Apellido del contacto |
| `data.informationContactData.email` | Texto | Sí, si llega el contacto | Correo del contacto, cifrado con RSA. Si no se descifra, la petición falla con HTTP 500 |
| `data.informationContactData.cellPhone` | Texto | Sí, si llega el contacto | Celular del contacto, cifrado con RSA. Si no se descifra, la petición falla con HTTP 500 |

Las reglas salen de los constructores de los modelos, que validan en este orden: tipo de persona, documento, producto, banco, actividad, medios de pago, ventas y contacto. La primera regla que falla corta la validación. [ProductBondGateway.java · 81-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/ProductBondGateway.java#L81-L131), [InformationContact.java · 44-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/InformationContact.java#L44-L66), [ArgumentValidator.java · 26-91](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L26-L91)

"Obligatorio" quiere decir no nulo y no vacío; un texto con solo espacios pasa. Los valores de las listas se comparan exactos, con mayúsculas y minúsculas. [ArgumentValidator.java · 34-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L34-L37), [Product.java · 25-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Product.java#L25-L32), [PaymentMethod.java · 22-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/enums/PaymentMethod.java#L22-L29)

**Entrada · lo que recibe**

```json
{
  "data": {
    "personType": "PJ",
    "documentType": "NIT",
    "documentNumber": "900123456",
    "documentCV": "7",
    "product": "Link",
    "accountEntity": "BAVV",
    "economicActivityMain": "Venta",
    "paymentMethods": ["PSE", "TC"],
    "averageSales": "500 M",
    "informationContactData": {
      "documentType": "CC",
      "documentNumber": "1000000001",
      "firstName": "Ana",
      "lastName": "Prueba",
      "email": "<correo cifrado con RSA>",
      "cellPhone": "<celular cifrado con RSA>"
    }
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"2000"` | La solicitud quedó guardada, y el contacto si llegó. El producto, los correos y la analítica se hacen después, en segundo plano: un fallo en ellos no cambia esta respuesta |
| 200 | `"4100"` | Falló una regla del body, o `Application` falta o no está en `validate-header.application`. Antes de responder lee la caché del usuario y deja un evento de analítica de fallo. No guarda nada |
| 200 | `"4105"` | El comercio ya tiene una solicitud guardada, o ya hay un contacto de ese comercio con ese documento. En el segundo caso la solicitud ya quedó guardada sin el contacto |
| 200 | `"4106"` | La petición no trae `idtoken`, o el token no tiene `custom:commerce`. No guarda nada |
| 200 | `"5005"` | Falló el guardado por otro motivo, como la conexión con DynamoDB o con KMS |
| 400 | — | La petición llegó sin body o con un JSON mal formado |
| 415 | — | El `Content-Type` no es `application/json` |
| 500 | — | `data` llegó nulo |
| 500 | — | El `email` o el `cellPhone` del contacto no se descifran con RSA. No guarda nada |
| 500 | — | Falló una regla, pero no se pudo leer la caché del usuario: por ejemplo, sin `idtoken` o con un usuario que no está en Redis |
| 500 | — | Falló una regla y la segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 500 | — | El `idtoken` no se descifra. Responde el [filtro de sesión](../index.md#filtro-de-sesión) |

[GlobalExceptionHandler.java · 34-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L34-L78), [RequiredValueExceptionHandler.java · 41-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L41-L61), [NotRequiredValueExceptionHandler.java · 41-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/NotRequiredValueExceptionHandler.java#L41-L61), [ErrorCodeConstant.java · 15-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/ErrorCodeConstant.java#L15-L22), [Constant.java · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L15)

Cómo leer el resultado: solo `"2000"` guardó la solicitud completa. Un `"4105"` puede venir de una solicitud anterior o del contacto de esta misma solicitud; la respuesta no los distingue.

El manejador global también traduce errores HTTP a `4102`, `4103` y `4104`. En este endpoint esos casos no llegan: la única llamada HTTP se hace después de responder. `4109` está declarado, pero ningún código lo usa. [GlobalExceptionHandler.java · 37-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L37-L56), [ErrorCodeConstant.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/ErrorCodeConstant.java#L21)

### Ejemplos

**Salida · lo que responde** cuando se guarda:

```json
{
  "stateCode": "2000"
}
```

**Salida · lo que responde** cuando el comercio ya tenía una solicitud:

```json
{
  "stateCode": "4105"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Solicitud de vinculación al modelo Gateway
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Product Bond Gateway
  participant R as Redis
  participant D as DynamoDB
  participant A as Tareas en segundo plano
  C->>F: POST /bond con idtoken y la solicitud
  F->>S: Petición con el usuario y el comercio del token
  S->>S: Valida el body y la cabecera Application
  alt Falla una regla
    S->>R: Lee la caché del usuario
    S-->>C: HTTP 200, stateCode 4100
  else Datos válidos
    S->>S: Toma el comercio del token
    alt Sin comercio
      S-->>C: HTTP 200, stateCode 4106
    else Con comercio
      S->>D: Guarda la solicitud si el comercio no tiene una
      S->>D: Guarda el contacto, si llegó
      alt Se guardó
        S-->>C: HTTP 200, stateCode 2000
        S->>A: Producto, correos y analítica
      else Falló el guardado
        S-->>C: HTTP 200, stateCode 4105 o 5005
        S->>A: Analítica de fallo
      end
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía la solicitud con sus cabeceras. Ver [Entrada](#entrada).
2. El filtro de la librería de cifrado descifra el `idtoken` y deja en la petición el usuario, el comercio y los atributos del token. Ver [Filtro de sesión](../index.md#filtro-de-sesión).
3. El handler arma el modelo de la solicitud, que valida el body y descifra con RSA el correo y el celular del contacto. Después arma el de las cabeceras, que valida `Application`. [ProductBondHandler.java · 37-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/handler/ProductBondHandler.java#L37-L43), [ProductBondMapper.java · 27-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/mapper/ProductBondMapper.java#L27-L30), [HeadersMapper.java · 30-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L30-L37)
4. Si falla una regla, el manejador de la excepción lee la caché del usuario con el `idtoken` y lanza en segundo plano el evento de analítica de fallo, con el mensaje de la regla. [RequiredValueExceptionHandler.java · 44-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L44-L54)
5. Responde `stateCode` `"4100"`. Si no pudo leer la caché, responde HTTP 500. [RequiredValueExceptionHandler.java · 56-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L56-L60)
6. Con los datos válidos, el servicio toma el comercio de `SessionBean`, que lo lee de los atributos de la petición. [ProductBondService.java · 59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L59), [ProductBondService.java · 119-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L119-L131)
7. Si no hay comercio, responde `"4106"` y lanza la analítica de fallo. [ProductBondService.java · 65-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L65-L71), [GlobalExceptionHandler.java · 57-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L57-L61)
8. Guarda la solicitud con la condición de que el comercio no tenga una. Ficha en el diccionario de datos: [Tabla de solicitudes](../../arquitectura/datos.md#tabla-de-solicitudes). [ProductBondService.java · 106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L106), [ProductBondGatewayPersistenceImpl.java · 37-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L37-L58)
9. Si llegó el contacto, lo guarda con la misma condición. Ficha: [Tabla de contactos](../../arquitectura/datos.md#tabla-de-contactos). [ProductBondService.java · 107-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L107-L112), [ProductBondGatewayPersistenceImpl.java · 60-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L60-L80)
10. Si se guardó, responde `"2000"`. [ProductBondService.java · 113](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L113), [Constant.java · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L15)
11. En segundo plano lanza el registro del producto y, en otra tarea, los correos y la analítica de éxito. Ver las subsecciones de abajo. [ProductBondService.java · 72-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L72-L77), [ProductBondService.java · 88-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L88-L99)
12. Si el guardado falló, responde `"4105"` cuando el comercio ya tenía la fila y `"5005"` en otro caso. [ProductBondService.java · 114-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L114-L116), [GlobalExceptionHandler.java · 62-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L62-L72)
13. También en ese caso lanza en segundo plano la analítica de fallo, siempre con `4105`. [ProductBondService.java · 80-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L80-L86)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al solicitar la vinculación
  A["Llega la petición"] --> B{"¿Trae body y es JSON válido?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| T{"¿Trae idtoken?"}
  T -->|Sí| T2{"¿El filtro lo descifra y lo lee?"}
  T2 -->|No| R500F["HTTP 500 del filtro"]
  T2 -->|Sí| D0
  T -->|No| D0{"¿data es nulo?"}
  D0 -->|Sí| R500N["HTTP 500"]
  D0 -->|No| V{"¿Cumple todas las reglas del body?"}
  V -->|"No: email o cellPhone sin cifrar"| R500C["HTTP 500"]
  V -->|"No: otra regla"| CA
  V -->|Sí| H{"¿Application está en la lista?"}
  H -->|No| CA{"¿Se lee la caché del usuario?"}
  CA -->|No| R500U["HTTP 500"]
  CA -->|Sí| R4100["stateCode 4100 y analítica de fallo"]
  H -->|Sí| CO{"¿El token trae custom:commerce?"}
  CO -->|No| R4106["stateCode 4106 y analítica de fallo"]
  CO -->|Sí| G1{"¿Se guardó la solicitud?"}
  G1 -->|"No: el comercio ya tenía una"| R4105["stateCode 4105 y analítica de fallo"]
  G1 -->|"No: otro error"| R5005["stateCode 5005 y analítica de fallo"]
  G1 -->|Sí| K{"¿Llegó el contacto?"}
  K -->|No| R2000["stateCode 2000"]
  K -->|Sí| G2{"¿Se guardó el contacto?"}
  G2 -->|"No: ya existía"| R4105C["stateCode 4105, solicitud guardada sin contacto"]
  G2 -->|"No: otro error"| R5005C["stateCode 5005, solicitud guardada sin contacto"]
  G2 -->|Sí| R2000
  R2000 --> ASY["En segundo plano: producto, correos y analítica de éxito"]
```

### Tareas en segundo plano

Después de responder `"2000"`, el servicio lanza dos tareas con `@Async` de Micronaut, que corren en otro hilo. Sus errores solo van al log: el cliente nunca se entera. [ProductBondService.java · 72-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L72-L77)

| Tarea | Qué hace | Si falla | Evidencia |
|---|---|---|---|
| Registro del producto | Llama al servicio de productos y espera su respuesta con `block()` | El error va al log; la solicitud sigue guardada | [ProductManagementService.java · 32-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L32-L61) |
| Correos y analítica | Lee la caché del usuario y lanza, cada uno en su propia tarea, los dos correos y la analítica de éxito | Si falla la lectura de la caché, no hay correos ni analítica. También pasa si la segunda parte del `idtoken` trae `-` o `_`, aunque el cliente reciba `"2000"`. Ver [Inconsistencias](../../configuracion/inconsistencias.md). Si fallan los correos, la analítica igual se envía | [ProductBondService.java · 88-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L88-L99), [NotificationService.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L51), [AnalyticsService.java · 41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L41) |

Los correos y la analítica de éxito no esperan uno al otro, porque el servicio de correos y el de analítica tienen su propio `@Async`. Micronaut también intercepta las dos tareas que `ProductBondService` llama dentro de su propia clase: comprobado en la clase `$ProductBondService$Definition$Intercepted` que genera al compilar.

Los atributos del token llegan al hilo de los correos. El servicio de correos lee `email`, `custom:first_name` y `custom:last_name` con `SessionBean`, que los busca en la petición en curso con `ServerRequestContext.currentRequest()`. Micronaut 3.6.0 pasa esa petición a las tareas `@Async`. Si aun así no los encuentra, no envía ninguno de los dos correos y solo lo deja en el log. Comprobado en `SessionBean.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar`, en `ServerRequestContextInstrumentation` de micronaut-http-server 3.6.0 y en `ExecutorServiceInstrumenter` de micronaut-context 3.6.0; no se probó con una llamada. [NotificationService.java · 138-143](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L138-L143)

### Llamada al servicio de productos

- **Método y URL:** `POST` a la URL de la propiedad `dale.url-product-management`, sin ruta ni parámetros agregados. Usa el cliente `pasarela-product-management`. [ProductManagementLowLevelClient.java · 41-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L41-L46), [ProductManagementLowLevelClient.java · 64-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L64-L71)
- **Reintentos:** el método lleva `@Retryable` con los valores por defecto de Micronaut 3.6: `attempts` 3 y `delay` 1s. [ProductManagementLowLevelClient.java · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L48)
- **Tiempo de espera:** el de [Propiedades](../../configuracion/propiedades.md#clientes-http), para conectar y para leer. [MicronautHttpClientTimeoutListener.java · 25-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/MicronautHttpClientTimeoutListener.java#L25-L33)
- **Qué lee de la respuesta:** `stateCode`, que solo deja en el log. Un error HTTP, de conexión o de lectura también va solo al log, con el cuerpo de la respuesta si lo hay. [ProductManagementLowLevelClient.java · 56-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L56-L61), [ProductManagementLowLevelClient.java · 81-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L81-L103), [ProductManagement.java · 22-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L22-L24)

Lo que recibe el servicio de productos:

| Cabecera | Origen |
|---|---|
| `idtoken` | Cabecera: `idtoken` |
| `RequestId` | Cabecera: `x-request-id` |
| `Application` | Fijo: `MS_PASARELA_PBG` |
| `Content-Type` | Micronaut: `application/json` |

[ProductManagementLowLevelClient.java · 73-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L73-L79), [Constant.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L25)

Si no llegó `x-request-id`, el cliente no puede agregar la cabecera `RequestId` sin valor y la llamada no se hace: el error solo va al log. Comprobado en `NettyHttpHeaders` de micronaut-http-netty 3.6.0, que pasa el valor a `DefaultHeaders.addObject` de Netty 4.1.79, que rechaza los nulos.

**Estructura · lo que envía al servicio externo**

```json
{
  "data": {
    "product": "Link",
    "model": "Gateway",
    "state": "Solicitado",
    "paymentMethods": ["PSE", "TC"]
  }
}
```

`product` y `paymentMethods` salen del body. `model` es fijo y `state` es el primer estado de `StateProduct`. [ProductManagementService.java · 43-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L43-L52), [Constant.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L27), [StateProduct.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/enums/StateProduct.java#L12), [BindingProduct.java · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/request/BindingProduct.java#L21-L26)

### Mensaje a la cola de notificaciones

- **Cola:** la que lee la librería `dale-pasarela-commons` del parámetro `/<dale.path-parameter-store>/lib/sqs/queue-link`, en la región del parámetro `/<dale.path-parameter-store>/application/region`. Comprobado en `DaleNotification.class` de `dale-pasarela-commons-1.1.0-5.jar`. [NotificationAdapter.java · 31-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L31-L32), [NotificationAdapter.java · 52-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L52-L61)
- **Para qué:** pedir dos correos con los mismos parámetros. El primero va al banco, con la plantilla `174`; el segundo, al comercio, con la plantilla `166`. [NotificationAdapter.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L26-L27), [NotificationService.java · 117-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L117-L128)

El correo al banco va a la dirección del parámetro `email` del banco en Parameter Store; el del comercio, al `email` de la caché del usuario. Si algo falla al armar los parámetros, no se envía ninguno; si falla el del banco, tampoco se envía el del comercio. Ver [Datos del banco](../../arquitectura/datos.md#datos-del-banco). [NotificationService.java · 60-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L60-L131)

Lo que recibe la cola de notificaciones:

| Campo | Origen |
|---|---|
| `userId` | Caché del usuario: `userId` |
| `ipAddress` | Caché del usuario: `ipAddress` |
| `recipients` | Una sola dirección: el `email` del banco en Parameter Store, o el `email` de la caché del usuario |
| `parameters` | Los parámetros de la tabla de abajo |
| `externalTemplateCode` | Fijo: `174` al banco y `166` al comercio |

[NotificationAdapter.java · 63-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L63-L78)

| Parámetro | Origen |
|---|---|
| `display-product-link` | `flex` si `product` es `Link`; si no, `none` |
| `display-product-pasarela` | Siempre `none`: compara `product` con `Pasarela`, que no es un producto válido |
| `name` | Token: `custom:first_name` |
| `last-name` | Token: `custom:last_name` |
| `email` | Token: `email` |
| `document-type` | Caché del usuario: las letras de `document`, en mayúsculas |
| `document-number` | Caché del usuario: los números de `document` |
| `ip-address` | Caché del usuario: `ipAddress` |
| `cellphone` | Caché del usuario: `phoneNumber` |
| `additional-contact-display` | `block` si llegó el contacto; si no, `none` |
| `additional-name`, `additional-last-name` | Body: `firstName` y `lastName` del contacto, solo si llegó |
| `additional-document-type` | Body: `documentType` del contacto, en mayúsculas, solo si llegó |
| `additional-document-number` | Body: `documentNumber` del contacto, solo si llegó |
| `additional-email`, `additional-cellphone` | Body: `email` y `cellPhone` del contacto ya descifrados, solo si llegó |
| `company-name` | Caché de comercios: `businessName` |
| `department` | Caché de comercios: `department` |
| `city` | Caché de comercios: `municipality` |
| `address` | Caché de comercios: `address` |
| `nit` | Body: `documentNumber` |
| `cv` | Body: `documentCV` |
| `economy-activity` | Body: `economicActivityMain` |
| `annual-sales` | Body: `averageSales` |
| `display-payment-aval` | Siempre `none`: busca `Pagos AVAL`, que no es un medio de pago válido |
| `display-payment-pse` | `block` si `paymentMethods` trae `PSE`; si no, `none` |
| `display-payment-tc` | `block` si `paymentMethods` trae `TC`; si no, `none` |
| `bank-name` | El nombre del banco de `accountEntity`, como `Banco AV Villas` |
| `bank-image` | Parameter Store: el parámetro `image` del banco |

[NotificationService.java · 64-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L64-L116), [NotificationService.java · 149-166](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L149-L166), [AccountEntity.java · 12-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/enums/AccountEntity.java#L12-L31), [Constant.java · 41-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L41-L45)

**Estructura · lo que envía a la cola.** La librería lo convierte a JSON y omite los campos nulos; dentro de `parameters`, los que no tienen valor van como `null`. Los valores son de ejemplo:

```json
{
  "userId": "<userId del usuario>",
  "ipAddress": "0.0.0.0",
  "recipients": ["banco@ejemplo.com"],
  "parameters": {
    "display-product-link": "flex",
    "display-product-pasarela": "none",
    "name": "Ana",
    "last-name": "Prueba",
    "email": "usuario@ejemplo.com",
    "document-type": "CC",
    "document-number": "1000000001",
    "ip-address": "0.0.0.0",
    "cellphone": "3000000000",
    "additional-contact-display": "block",
    "additional-name": "Ana",
    "additional-last-name": "Prueba",
    "additional-document-type": "CC",
    "additional-document-number": "1000000001",
    "additional-email": "contacto@ejemplo.com",
    "additional-cellphone": "3000000001",
    "company-name": "Comercio de Prueba S.A.S.",
    "department": "Cundinamarca",
    "city": "Bogota",
    "address": "Calle 123 45 67",
    "nit": "900123456",
    "cv": "7",
    "economy-activity": "Venta",
    "annual-sales": "500 M",
    "display-payment-aval": "none",
    "display-payment-pse": "block",
    "display-payment-tc": "block",
    "bank-name": "Banco AV Villas",
    "bank-image": "<parámetro image del banco>"
  },
  "externalTemplateCode": "174"
}
```

La librería deja en el log el mensaje completo, con los datos personales del usuario y del contacto en claro.

### Mensaje a la cola de analítica

- **Cola:** la envía la librería `dale-portal-lib-analytics-queuer` (`AnalyticMessageService`), en la propiedad `aws.sqs.analytic-queue`, por defecto `dale-portal-sqs-analytics-kinesis-sender`. [AnalyticsEventRequestGatewayAdapter.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L64), [AnalyticsEventRequestGatewayAdapter.java · 92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L92)
- **Evento:** código `110001`, nombre `Form request products model Gateway`, nemónico `REQUEST_GATEWAY`, versión `1.0.0`; `result` `true` en el éxito y `false` en el fallo. Canal `PASARELA`. [AnalyticConstant.java · 13-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/AnalyticConstant.java#L13-L16), [AnalyticConstant.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/AnalyticConstant.java#L30)
- **Detalles:** hay tres variantes. En todas, un error al armar o enviar el evento solo va al log. [AnalyticsService.java · 41-143](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L41-L143)
  - **Éxito:** `statusCode` `2000` y los datos de la solicitud. [AnalyticsService.java · 41-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L41-L68)
  - **Fallo al guardar o sin comercio:** los mismos detalles con `statusCode` `4105`, más `error` con `The request gateway send already exists in database`. Es igual para `4105`, `4106` y `5005`. [ProductBondService.java · 80-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L80-L86), [AnalyticsService.java · 70-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L70-L106), [Constant.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L32-L33)
  - **Fallo de validación:** solo `statusCode` `4100`, `error` con el mensaje de la regla y `commerceId`. [AnalyticsService.java · 108-143](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L108-L143)

| Campo | Tipo | Qué es |
|---|---|---|
| `version` | Texto | `1.0.0` |
| `eventCode` | Número | `110001` |
| `eventName` | Texto | `Form request products model Gateway` |
| `eventMnemonic` | Texto | `REQUEST_GATEWAY` |
| `timestamp` | Fecha | Momento del envío, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSSZZ` |
| `result` | Booleano | `true` en el éxito, `false` en los dos fallos |
| `details` | Lista | Pares `key` y `value`: `statusCode`, `commerceId` (de la caché del usuario), `documentType`, `documentNumber`, `verificationDigit`, `products`, `accountEntity`, `economicActivityMain`, `paymentMethods`, `averageSales` y, si llegó el contacto, `informationContactData` con sus seis datos |
| `audit.application` | Texto | Cabecera `Application`, en mayúsculas |
| `audit.clientIdType` | Texto | Caché del usuario: las letras de `document`, en mayúsculas |
| `audit.clientId` | Texto | Caché del usuario: los números de `document` |
| `audit.requestId` | Texto | Cabecera `x-request-id` |
| `audit.ipAddress` | Texto | Caché del usuario: `ipAddress` |
| `audit.sessionId` | Texto | Caché del usuario: `sessionId` |
| `audit.channel` | Texto | `PASARELA` |
| `source.userAgent` | Texto | Caché del usuario: `userAgent` |

[AnalyticsEventRequestGatewayAdapter.java · 39-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L39-L112), [AnalyticsService.java · 145-237](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L145-L237)

El detalle del contacto lleva el correo y el celular ya descifrados. `audit.application` y `audit.clientIdType` se pasan a mayúsculas sin revisar si son nulos: si falta `Application`, el evento no se envía. [AnalyticsService.java · 209-237](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L209-L237), [AnalyticsEventRequestGatewayAdapter.java · 52-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L52-L53)

**Estructura · lo que envía** en el éxito:

```json
{
  "version": "1.0.0",
  "eventCode": 110001,
  "eventMnemonic": "REQUEST_GATEWAY",
  "eventName": "Form request products model Gateway",
  "timestamp": "2026-12-01T10:00:00.000+0000",
  "result": true,
  "details": [
    { "key": "statusCode", "value": "2000" },
    { "key": "commerceId", "value": "COM-001" },
    { "key": "documentType", "value": "NIT" },
    { "key": "documentNumber", "value": "900123456" },
    { "key": "verificationDigit", "value": "7" },
    { "key": "products", "value": "Link" },
    { "key": "accountEntity", "value": "BAVV" },
    { "key": "economicActivityMain", "value": "Venta" },
    { "key": "paymentMethods", "value": ["PSE", "TC"] },
    { "key": "averageSales", "value": "500 M" },
    {
      "key": "informationContactData",
      "value": [
        { "key": "documentType", "value": "CC" },
        { "key": "documentNumber", "value": "1000000001" },
        { "key": "firstName", "value": "Ana" },
        { "key": "lastName", "value": "Prueba" },
        { "key": "email", "value": "contacto@ejemplo.com" },
        { "key": "cellphone", "value": "3000000001" }
      ]
    }
  ],
  "audit": {
    "application": "MF_PASARELA",
    "sessionId": "sesion-prueba-001",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PASARELA",
    "requestId": "e4eaaaf2-0000-4000-8000-000000000001",
    "ipAddress": "0.0.0.0"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /bond`, deja el body en el log y pasa `data` y la petición al handler | [ProductBondController.java · 32-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L32-L62) |
| Handler | Pide los dos modelos a los mappers y llama al servicio por su puerto | [ProductBondHandler.java · 37-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/handler/ProductBondHandler.java#L37-L43) |
| Mapper de la solicitud | Construye `ProductBondGateway`, que valida el body | [ProductBondMapper.java · 27-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/mapper/ProductBondMapper.java#L27-L30), [ProductBondGateway.java · 81-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/ProductBondGateway.java#L81-L131) |
| Modelo del contacto | Valida el contacto y descifra su correo y su celular con RSA | [InformationContact.java · 44-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/InformationContact.java#L44-L66), [RSADecryptionLibrary.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/RSADecryptionLibrary.java#L31-L39) |
| Mapper de cabeceras | Construye `HeadersModel`, que valida `Application` contra `validate-header.application` | [HeadersMapper.java · 30-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L30-L37), [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39) |
| Validador | Las reglas de obligatorio, listas y cifrado | [ArgumentValidator.java · 26-91](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L26-L91) |
| Servicio principal | Toma el comercio del token, guarda y lanza las tareas en segundo plano | [ProductBondService.java · 55-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L55-L131) |
| Persistencia | Guarda las dos filas con la condición de que no existan | [ProductBondGatewayPersistenceImpl.java · 37-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L37-L95) |
| Servicio de productos | Arma el producto en estado `Solicitado` y lo envía | [ProductManagementService.java · 32-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L32-L61), [ProductManagementLowLevelClient.java · 48-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L48-L104) |
| Servicio de correos | Arma los parámetros y envía los dos correos | [NotificationService.java · 51-178](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L51-L178), [NotificationAdapter.java · 38-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L38-L78) |
| Servicio de analítica | Arma los tres tipos de evento y los entrega a la librería | [AnalyticsService.java · 41-237](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L41-L237), [AnalyticsEventRequestGatewayAdapter.java · 39-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L39-L112) |
| Cachés | Leen el usuario y el comercio con la librería de Redis | [UserCacheAdapter.java · 32-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/usercache/UserCacheAdapter.java#L32-L40), [CommerceProfileAdapter.java · 31-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/commerceprofile/CommerceProfileAdapter.java#L31-L38) |
| Manejadores de excepciones | Convierten cada error en su `stateCode` con HTTP 200 | [GlobalExceptionHandler.java · 34-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L34-L78), [RequiredValueExceptionHandler.java · 41-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L41-L61), [NotRequiredValueExceptionHandler.java · 41-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/NotRequiredValueExceptionHandler.java#L41-L61) |
| Tiempo de espera | Fija cuánto espera el cliente HTTP para conectar y para leer: los segundos de `integration.timeout.seconds` o, si no está o no es válida, los de `product.bond.gateway.integration.timeout.default-seconds` (29) | [IntegrationTimeoutProperties.java · 32-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/IntegrationTimeoutProperties.java#L32-L74), [MicronautHttpClientTimeoutListener.java · 25-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/MicronautHttpClientTimeoutListener.java#L25-L33), [application.yml · 36-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L36-L41) |
| Tablas | Donde queda la solicitud. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [ProductBondGatewayDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayDynamoEntity.java#L26), [ProductBondGatewayContactDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayContactDynamoEntity.java#L26) |
