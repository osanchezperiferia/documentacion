---
title: Piezas del servicio
summary: Las piezas que forman Payment Methods, de dónde lee la lista y dónde guarda la copia.
---
# Piezas del servicio

Esta página abre la caja de Payment Methods y muestra sus piezas: lo que atiende las peticiones, de dónde lee la lista de medios de pago, dónde guarda la copia y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Payment Methods
  accDescr: El filtro de sesión, la API HTTP, Parameter Store y la tabla de datos volátiles
  CLI["Cliente de la API"]
  subgraph APP["Payment Methods · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  subgraph PST["Parameter Store"]
    CFG["Configuración del servicio"]
    LIS["Lista de medios de pago"]
  end
  TVOL[("Tabla de datos volátiles<br/>(DynamoDB)")]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Si no rechaza idtoken"| API
  API -->|"3. Lee en cada consulta"| LIS
  API -->|"4. Escribe la copia"| TVOL
  APP -->|"5. Lee al arrancar"| CFG
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de seguridad. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `commons-dale-security-1.0.1.jar`
2. Si el filtro puede descifrar y leer `idtoken`, o si la cabecera falta o llega vacía, deja seguir la petición. Si no puede, responde él mismo un error. Sin la cabecera, la API responde `4100` antes de llegar al controlador. `SessionFilter.class` en el mismo `.jar`, [PaymentMethodController.java · 85-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L85-L90)
3. La API pide a Parameter Store el parámetro con la lista. Lo hace en cada consulta, sin guardarlo en memoria. [PSPaymentMethodsAdapter.java · 35-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L35-L51), [PSPaymentMethodsProviderImpl.java · 29-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L29-L41)
4. Guarda una copia de la respuesta en la tabla de datos volátiles, con la librería interna. [PaymentMethodService.java · 108-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L108-L118), [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46)
5. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Payment Methods | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L21-L26), [build.gradle · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L12-L14) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Un controlador con un endpoint. Ver [API](../api/index.md) | [PaymentMethodController.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L29), [build.gradle · 42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L42) |
| Filtro de sesión | Librería `commons-dale-security` | Filtro HTTP que Micronaut aplica a todas las rutas. Descifra `idtoken` y guarda el usuario y el comercio en la petición | `SessionFilter.class` en `commons-dale-security-1.0.1.jar`, [build.gradle · 56-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L56-L59) |
| Lista de medios de pago | Parameter Store, con el AWS SDK v2 | Un parámetro con el identificador y el nombre de cada medio. Ver [Datos](datos.md#lista-de-medios-de-pago) | [ParameterKeyConfiguration.java · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/ParameterKeyConfiguration.java#L13), [AwsConfiguration.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L34-L40) |
| Tabla de datos volátiles | DynamoDB, dentro de la librería `dale-pasarela-commons` | Una fila con la copia de la última lista respondida. Ver [Datos](datos.md#tabla-de-datos-volátiles) | [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |
| Configuración del servicio | Parameter Store, con Micronaut | De donde salen las propiedades que no están en el repositorio | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L49) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L6-L13)

El código crea además un cliente de S3 y una clase que baja un certificado de un bucket. Solo los usa el cliente HTTP de CSC, que hoy no se usa: ver [En el código, sin uso](integraciones.md#en-el-código-sin-uso). [AwsConfiguration.java · 22-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L22-L27), [SslConfig.java · 35-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L35-L39)
