---
title: Listar medios de pago
summary: Devuelve los medios de pago disponibles, con su identificador y su nombre.
---
# Listar medios de pago

Devuelve los medios de pago disponibles, cada uno con su identificador y su nombre. La lista es la misma para todos los que consultan. El servicio la lee de Parameter Store en cada consulta y, antes de responder, guarda una copia en DynamoDB.

`GET /payment/methods`

## Entrada

No lleva parámetros ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. El [filtro de sesión](../index.md#filtro-de-sesión) lo descifra, pero el endpoint no usa su contenido. Si falta, responde `4100`. [PaymentMethodController.java · 86-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L86-L87) |

La documentación OpenAPI pide también `RequestId` y `Application`, pero el código no las lee: la consulta funciona sin ellas. [PaymentMethodController.java · 71-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L71-L84)

**Entrada · lo que recibe**

```http
GET /payment/methods HTTP/1.1
idtoken: <idtoken cifrado>
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | Leyó la lista y guardó la copia. `data` trae los medios de pago. [PaymentMethodService.java · 71-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L71-L79) |
| 200 | `4004` | La lista no tiene ningún medio: el parámetro solo tiene separadores, como `;`. No guarda la copia. [PaymentMethodService.java · 65-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L65-L70) |
| 200 | `4100` | Falta la cabecera `idtoken`. [UnsatisfiedHeaderRouteExceptionHandler.java · 28-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/UnsatisfiedHeaderRouteExceptionHandler.java#L28-L36) |
| 200 | `5005` | Leyó la lista, pero no pudo guardar la copia en DynamoDB. [PaymentMethodService.java · 111-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L111-L116), [GlobalExceptionHandler.java · 62-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L62-L65) |
| 500 | — | No pudo leer el parámetro, o está vacío o mal escrito. Responde el JSON de error de Micronaut. [PSPaymentMethodsAdapter.java · 52-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L52-L55) |
| 500 | — | El filtro de sesión no pudo descifrar o leer `idtoken`. Ver [Filtro de sesión](../index.md#filtro-de-sesión) |
| 500 | — | Falta una propiedad que el endpoint necesita, como `dale.url-user-cache`. Ver [Propiedades](../../configuracion/propiedades.md) |

`data` tiene estos campos:

| Campo | Tipo | Siempre viene | Qué es |
|---|---|---|---|
| `paymentMethods` | Lista | Sí, con `2000` | Los medios de pago, en el orden del parámetro. [PaymentMethodsResponse.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/response/PaymentMethodsResponse.java#L26) |
| `paymentMethods[].identifier` | Texto | Si no está vacío en el parámetro | Identificador del medio. [PaymentMethodInfo.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/response/PaymentMethodInfo.java#L25) |
| `paymentMethods[].description` | Texto | Si no está vacío en el parámetro | Nombre del medio. [PaymentMethodInfo.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/response/PaymentMethodInfo.java#L31) |

### Ejemplos

**Salida · lo que responde** cuando hay medios de pago:

```json
{
  "stateCode": "2000",
  "data": {
    "paymentMethods": [
      {
        "identifier": "1",
        "description": "Pagos AVAL"
      },
      {
        "identifier": "2",
        "description": "TC"
      },
      {
        "identifier": "3",
        "description": "PSE"
      }
    ]
  }
}
```

**Salida · lo que responde** cuando la lista está vacía:

```json
{
  "stateCode": "4004"
}
```

**Salida · lo que responde** cuando no pudo guardar la copia:

```json
{
  "stateCode": "5005"
}
```

**Salida · lo que responde** con HTTP 500, cuando no pudo leer la lista o está mal escrita:

```json
{
  "message": "Internal Server Error",
  "_embedded": {
    "errors": [
      {
        "message": "Internal Server Error: The payment methods are incorrectly parameterized"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/payment/methods",
      "templated": false
    }
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de los medios de pago
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Payment Methods
  participant P as Parameter Store
  participant D as Tabla de datos volátiles
  C->>F: GET con idtoken
  alt No puede descifrar o leer idtoken
    F-->>C: HTTP 500 con code y message
  else idtoken válido, vacío o ausente
    F->>S: Deja seguir la petición
    alt Falta idtoken
      S-->>C: HTTP 200, stateCode 4100
    else Trae idtoken
      S->>P: Pide el parámetro con la lista
      alt Falla la lectura o el texto está mal escrito
        P-->>S: Error, o un texto que no se puede separar
        S-->>C: HTTP 500 de Micronaut
      else Texto correcto
        P-->>S: Texto con los medios de pago
        S->>S: Separa el texto en una lista
        alt La lista está vacía
          S-->>C: HTTP 200, stateCode 4004
        else Tiene medios de pago
          S->>D: Guarda la copia con vencimiento
          alt Falla al guardar
            D-->>S: Error
            S-->>C: HTTP 200, stateCode 5005
          else Guardó
            D-->>S: Confirma
            S-->>C: HTTP 200, stateCode 2000 con la lista
          end
        end
      end
    end
  end
```

**Paso a paso del diagrama**

1. El cliente pide la lista con la cabecera `idtoken`. [PaymentMethodController.java · 85-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L85-L90)
2. Si no puede descifrar o leer el token, el filtro responde el error y la petición termina. Ver [Filtro de sesión](../index.md#filtro-de-sesión). `SessionFilter.class` en `commons-dale-security-1.0.1.jar`
3. En los demás casos el filtro deja seguir la petición, también si `idtoken` falta o está vacío. `SessionFilter.class` en el mismo `.jar`
4. Sin la cabecera, Micronaut no llama al controlador y el manejador responde `4100`. [UnsatisfiedHeaderRouteExceptionHandler.java · 28-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/UnsatisfiedHeaderRouteExceptionHandler.java#L28-L36)
5. El servicio pide el parámetro a Parameter Store, ya descifrado. [PSPaymentMethodsAdapter.java · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L39-L42), [AwsConfiguration.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L34-L40) Ficha en el diccionario de datos: [Lista de medios de pago](../../arquitectura/datos.md#lista-de-medios-de-pago).
6. Parameter Store falla, o devuelve un texto que no tiene la forma esperada. [PSPaymentMethodsProviderImpl.java · 36-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L36-L40), [PSPaymentMethodsAdapter.java · 44-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L44-L55)
7. La excepción no tiene manejador y responde el HTTP 500 de Micronaut. Ver [Errores que no se convierten en stateCode](#errores-que-no-se-convierten-en-statecode). [PSPaymentMethodsAdapter.java · 52-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L52-L55)
8. Parameter Store devuelve el texto con los medios de pago. [AwsConfiguration.java · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L39)
9. El adaptador separa el texto por `;` y cada parte por `,`. [PSPaymentMethodsAdapter.java · 39-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L39-L51)
10. Si la lista quedó vacía, responde `4004` y no guarda nada. [PaymentMethodService.java · 65-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L65-L70)
11. Arma la respuesta y guarda una copia en la tabla de datos volátiles. [PaymentMethodService.java · 71-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L71-L73), [PaymentMethodService.java · 108-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L108-L118) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
12. DynamoDB no pudo guardar la copia. [PaymentMethodService.java · 114-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L114-L116)
13. El servicio envuelve el error en `GlobalException` y el manejador responde `5005`. La lista se pierde. [PaymentMethodService.java · 52-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L52-L57), [GlobalExceptionHandler.java · 62-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L62-L65)
14. DynamoDB confirma la escritura. [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46)
15. Responde `2000` con la lista. [PaymentMethodService.java · 74-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L74-L79)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar los medios de pago
  A["Llega la petición"] --> B{"¿Trae idtoken con valor?"}
  B -->|Sí| C{"¿El filtro lo descifra y lo lee?"}
  C -->|No| E500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| F{"¿Están las propiedades que necesita?"}
  B -->|No| D{"¿La cabecera existe, aunque esté vacía?"}
  D -->|No| R4100["HTTP 200, stateCode 4100"]
  D -->|Sí| F
  F -->|No| E500["HTTP 500 de Micronaut"]
  F -->|Sí| P["Pide el parámetro a Parameter Store"]
  P --> G{"¿Lo pudo leer?"}
  G -->|No| E500
  G -->|Sí| H{"¿Cada parte se separa en al menos dos valores?"}
  H -->|No| E500
  H -->|Sí| I{"¿Hay al menos un medio?"}
  I -->|No| R4004["HTTP 200, stateCode 4004"]
  I -->|Sí| J["Guarda la copia en DynamoDB"]
  J --> K{"¿La pudo guardar?"}
  K -->|No| R5005["HTTP 200, stateCode 5005"]
  K -->|Sí| R2000["HTTP 200, stateCode 2000 con la lista"]
```

Las dos llamadas a AWS son síncronas y ocurren una tras otra: la consulta espera a las dos antes de responder. El tiempo de espera de `integration.timeout.seconds` no las cubre, porque solo aplica a los clientes HTTP. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [AwsConfiguration.java · 27-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L27-L40), [MicronautHttpClientTimeoutListener.java · 18-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/MicronautHttpClientTimeoutListener.java#L18-L24)

### Errores que no se convierten en stateCode

La documentación OpenAPI del endpoint anuncia `4114`, `4115` y `4116` para los problemas con Parameter Store, pero el endpoint responde HTTP 500 sin `stateCode`. [PaymentMethodController.java · 56-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L56-L67)

Pasa por el momento en que se lanza el error. El adaptador lee el parámetro antes de devolver el `Mono`, así que la excepción sale directa y no pasa por el `onErrorResume` del servicio. Nadie la convierte en `GlobalException`, y no hay un manejador para ella. [PSPaymentMethodsAdapter.java · 35-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L35-L57), [PaymentMethodService.java · 52-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L52-L57)

El mensaje siempre es `The payment methods are incorrectly parameterized`, aunque lo que haya fallado sea el acceso a Parameter Store. El adaptador atrapa cualquier error y lo cambia por ese mensaje. La causa real queda en el log. [PSPaymentMethodsAdapter.java · 52-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L52-L55), [PSPaymentMethodsProviderImpl.java · 36-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L36-L40), [MessageConstant.java · 21-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/constant/MessageConstant.java#L21-L22)

### Lectura de la lista en Parameter Store

| Dato | Valor | Evidencia |
|---|---|---|
| Operación | `GetParameter`, con `withDecryption` en `true` | [AwsConfiguration.java · 35-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L35-L38) |
| Nombre del parámetro | `/` + valor de `csc.path-parameter-store` + `/payment-methods/parameter-store/payment-methods` | [PSPaymentMethodsProviderImpl.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L29-L35), [ParameterKeyConfiguration.java · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/ParameterKeyConfiguration.java#L13) |
| Región | `us-east-2`, fija en la librería | [AwsConfiguration.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L38), `Constant.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Qué lee de la respuesta | El valor del parámetro, un texto | [AwsConfiguration.java · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L39) |

El texto lleva un medio de pago por cada parte separada con `;`. Cada parte lleva el identificador, una coma y el nombre. [PSPaymentMethodsAdapter.java · 39-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L39-L51)

**Estructura · texto del parámetro**

```text
1,Pagos AVAL;2,TC;3,PSE
```

El código no quita espacios ni valida los valores. Estas son las reglas que resultan de cómo lo separa:

| Texto | Qué pasa |
|---|---|
| Un `;` al final | Se ignora |
| Una parte sin coma o sin nombre, como `1` o `1,` | HTTP 500 para toda la consulta |
| Una parte vacía al inicio o en medio, como `;1,TC` o `1,TC;;2,PSE` | HTTP 500 para toda la consulta |
| Más de una coma, como `1,TC,PSE` | Usa solo los dos primeros valores |
| Un identificador vacío, como `,PSE` | Responde el medio sin `identifier` |
| Un nombre vacío seguido de otra coma, como `1,,PSE` | Responde el medio sin `description` |
| Solo `;` | Lista vacía: responde `4004` |

Ficha en el diccionario de datos: [Lista de medios de pago](../../arquitectura/datos.md#lista-de-medios-de-pago).

### Copia de la lista en DynamoDB

El servicio guarda la respuesta en la tabla `dale-volatile_data` con la librería `dale-pasarela-commons`. Siempre usa la misma fila, así que cada consulta reemplaza la copia anterior. [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46)

| Atributo | Origen | Evidencia |
|---|---|---|
| `id` | `PAYMENT_METHODS`, fijo | [Constant.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L34) |
| `data` | El contenido de `data` de la respuesta, como texto JSON | [PaymentMethodService.java · 112-113](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L112-L113) |
| `expiration` | La hora actual, en segundos, más el valor de `csc.timer-data-volatile` | [CommonUtil.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L26-L27), `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar` |

**Estructura · lo que guarda en la tabla**

```json
{
  "id": "PAYMENT_METHODS",
  "data": "{\"paymentMethods\":[{\"identifier\":\"1\",\"description\":\"Pagos AVAL\"}]}",
  "expiration": 1798000000
}
```

Ningún código de este servicio lee la copia. Aun así, si no se puede guardar, la consulta falla con `5005`. [CommonUtil.java · 48-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L48-L51), [PaymentMethodService.java · 111-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L111-L116)

Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes de que la petición llegue al controlador. Está en la librería de seguridad | `SessionFilter.class` en `commons-dale-security-1.0.1.jar` |
| Controlador | Recibe el `GET`, exige `idtoken` y lo pasa al handler | [PaymentMethodController.java · 85-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L85-L90) |
| Handler | Llama al servicio por el puerto de entrada | [PaymentMethodHandler.java · 28-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/handler/PaymentMethodHandler.java#L28-L31) |
| Servicio de dominio | Pide la lista, arma la respuesta, guarda la copia y decide el `stateCode` | [PaymentMethodService.java · 49-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L49-L118) |
| Puerto de la lista | Interfaz con la que el servicio pide los medios de pago | [PSPaymentMethodsIntegrationPort.java · 14-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/port/spi/PSPaymentMethodsIntegrationPort.java#L14-L19) |
| Adaptador de la lista | Convierte el texto del parámetro en una lista | [PSPaymentMethodsAdapter.java · 34-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L34-L57) |
| Proveedor de Parameter Store | Arma el nombre del parámetro y lo lee | [PSPaymentMethodsProviderImpl.java · 28-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L28-L41) |
| Cliente de Parameter Store | Cliente del AWS SDK v2, que se crea una vez y se reutiliza | [AwsConfiguration.java · 25-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L25-L40) |
| `CommonUtil` | Guarda la copia con la librería interna | [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |
| Clases de la respuesta | `GenericData`, `PaymentMethodsResponse` y `PaymentMethodInfo` | [GenericData.java · 21-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L21-L27), [PaymentMethodsResponse.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/response/PaymentMethodsResponse.java#L23-L27), [PaymentMethodInfo.java · 22-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/response/PaymentMethodInfo.java#L22-L32) |
| Códigos de respuesta | Los valores de `stateCode` | [ResponseCodeConstant.java · 15-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/constant/ResponseCodeConstant.java#L15-L26) |
| Manejador de cabecera ausente | Responde `4100` | [UnsatisfiedHeaderRouteExceptionHandler.java · 24-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/UnsatisfiedHeaderRouteExceptionHandler.java#L24-L37) |
| Manejador de `GlobalException` | Responde `5005` cuando falla la copia | [GlobalExceptionHandler.java · 29-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L29-L73) |
| Lista de medios de pago | El parámetro que se lee. Ver [Datos](../../arquitectura/datos.md#lista-de-medios-de-pago) | [ParameterKeyConfiguration.java · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/ParameterKeyConfiguration.java#L13) |
| Tabla de datos volátiles | Donde queda la copia. Ver [Datos](../../arquitectura/datos.md#tabla-de-datos-volátiles) | [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |
