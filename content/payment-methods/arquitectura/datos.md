---
title: Datos
summary: Lo que Payment Methods guarda en DynamoDB y lo que lee de Parameter Store, atributo por atributo.
---
# Datos

Esta página reúne la información que Payment Methods consulta y guarda: la lista de medios de pago, que lee, y una copia de esa lista, que escribe. Sirve para saber dónde se cambia la lista y dónde queda cada dato.

El servicio no es dueño de una base de datos propia: usa un parámetro de Parameter Store y una fila de una tabla de DynamoDB. No usa Redis.

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| Lista de medios de pago | Parameter Store | El identificador y el nombre de cada medio de pago, en un solo texto | Ninguno: el servicio no la escribe | [Listar medios de pago](../api/medios-de-pago/listar.md) | [Lectura de la lista en Parameter Store](../api/medios-de-pago/listar.md#lectura-de-la-lista-en-parameter-store) |
| Tabla de datos volátiles | DynamoDB | Una copia de la última lista respondida, con fecha de vencimiento | [Listar medios de pago](../api/medios-de-pago/listar.md) | Ninguno | [Copia de la lista en DynamoDB](../api/medios-de-pago/listar.md#copia-de-la-lista-en-dynamodb) |

Ningún código del servicio lee la copia: `CommonUtil.getDataVolatile` existe, pero nadie lo llama. Toda consulta vuelve a leer Parameter Store. [CommonUtil.java · 48-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L48-L51), [PaymentMethodService.java · 103-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L103-L106)

## Diccionario de datos

Una ficha por almacén: de dónde sale su nombre, su clave y cada atributo con quién lo escribe, con qué valor y quién lo lee. La lista de medios de pago es un solo texto sin clase propia, así que su ficha describe ese texto.

### Lista de medios de pago

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | `/<ruta>/payment-methods/parameter-store/payment-methods`. `<ruta>` es el valor de la propiedad `csc.path-parameter-store`; el resto está fijo en el código | [PSPaymentMethodsProviderImpl.java · 23-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L23-L35), [ParameterKeyConfiguration.java · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/ParameterKeyConfiguration.java#L13) |
| Quién la lee | `PSPaymentMethodsProviderImpl`, con `GetParameter` del AWS SDK v2 y `withDecryption` en `true` | [PSPaymentMethodsProviderImpl.java · 29-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L29-L41), [AwsConfiguration.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L34-L40) |
| Región | `us-east-2`, fija en la librería | [AwsConfiguration.java · 37-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L37-L38), `Constant.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Cuándo se lee | En cada consulta. El cliente de AWS se crea una vez y se reutiliza; el valor no se guarda en memoria | [AwsConfiguration.java · 25-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L25-L32) |
| Clase en la que se convierte | `PaymentMethods`, con una lista de `PaymentMethodInformation` | [PSPaymentMethodsAdapter.java · 43-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L43-L56) |

| Dato que guarda | Tipo | Qué significa | Formato | Escriben | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| El valor del parámetro | Texto | Los medios de pago disponibles, en el orden en que se responden | `<identificador>,<nombre>` por cada medio, separados por `;`. Ejemplo de las pruebas: `1,Pagos AVAL;2,TC;3,PSE` | Ninguna operación de este servicio | [Listar medios de pago](../api/medios-de-pago/listar.md) → arma la respuesta | [PSPaymentMethodsAdapter.java · 39-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L39-L51), [PSPaymentMethodsAdapterTest.java · 40-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/test/java/com/avaldigitallabs/ms/infraestructure/adapter/PSPaymentMethodsAdapterTest.java#L40-L52) |

Las reglas del texto y lo que pasa si está mal escrito están en [Lectura de la lista en Parameter Store](../api/medios-de-pago/listar.md#lectura-de-la-lista-en-parameter-store).

### Tabla de datos volátiles

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | `dale-volatile_data`, fijo en la librería | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Clase que la mapea | `VolatileDynamoModel`, de la librería. La escribe `VolatileData.saveVolatileData`, con `DynamoDBMapper.save` | `VolatileData.class` en el mismo `.jar`, [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |
| Clave de partición | `id`. Este servicio usa siempre `PAYMENT_METHODS`, así que tiene una sola fila y cada consulta la reemplaza | [Constant.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L34), [CommonUtil.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L45) |
| Clave de ordenamiento | No tiene | `VolatileDynamoModel.class` en el mismo `.jar` |
| Índices | No tiene: la librería no declara índices | `VolatileDynamoModel.class` en el mismo `.jar` |
| Región | `us-east-2`, fija en la librería | `AwsConfiguration.class` y `Constant.class` en el mismo `.jar` |
| Cómo responde si falla | La consulta responde `5005`, aunque la lista ya se haya leído bien | [PaymentMethodService.java · 111-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L111-L116), [GlobalExceptionHandler.java · 62-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L62-L65) |

#### Atributos

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `id` | Texto | Nombre del dato guardado | `PAYMENT_METHODS` | [Listar medios de pago](../api/medios-de-pago/listar.md) → `PAYMENT_METHODS`, fijo, para reemplazar siempre la misma fila | Ninguna operación | [Constant.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L34), [CommonUtil.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L45) |
| `data` | Texto | La lista de medios de pago, en JSON | El JSON de `PaymentMethodsResponse`: `paymentMethods`, con `identifier` y `description` de cada medio, si no están vacíos | [Listar medios de pago](../api/medios-de-pago/listar.md) → el mismo contenido que responde en `data` | Ninguna operación | [PaymentMethodService.java · 112-113](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L112-L113), [PaymentMethodsResponse.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/response/PaymentMethodsResponse.java#L23-L27) |
| `expiration` | Número | Momento, en segundos desde 1970, en que vence la copia | La hora actual más `csc.timer-data-volatile` segundos | [Listar medios de pago](../api/medios-de-pago/listar.md) → al guardar, para que la copia venza | Ninguna operación | [CommonUtil.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L26-L27), `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar` |

La clase `VolatileDynamoModel` declara esos tres campos y ninguno más. Comprobado en `VolatileDynamoModel.class`.

La misma librería guarda en esta tabla el token de CSC cuando alguien lo pide. En este servicio solo lo pide el cliente de CSC, que hoy no se usa: ver [En el código, sin uso](integraciones.md#en-el-código-sin-uso). [TokenUtil.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/csc/util/TokenUtil.java#L26-L37)
