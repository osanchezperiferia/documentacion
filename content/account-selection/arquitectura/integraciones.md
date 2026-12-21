---
title: Integraciones
summary: Los sistemas fuera del código de Account Selection con los que habla, para qué y dónde está el detalle.
---
# Integraciones

Esta página lista con qué habla Account Selection fuera de su propio código. El servicio no llama a otros servicios por HTTP y no lee ni escribe colas. Solo usa servicios de AWS y tres librerías internas del equipo. El detalle de cada uso está en la sección enlazada en *Detalle*.

## Otros

El servicio no llama a servicios HTTP ni usa colas, así que solo tiene esta tabla.

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| DynamoDB | Guardar, asociar y consultar las cuentas | `DynamoDBMapper` del AWS SDK v1, con el punto de conexión y la región de la configuración | `aws.params.serviceEndpoint` y `aws.params.defaultRegion` · [AwsConfiguration.java · 35-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L35-L49) | [Tabla de cuentas](datos.md#tabla-de-cuentas) |
| KMS | Dar el material con que se cifra y firma el número de cuenta | `DirectKmsMaterialProvider` del DynamoDB Encryption Client, con el cliente `AWSKMSAsync` | `aws.params.keyArn` y `aws.params.defaultRegion` · [AwsConfiguration.java · 51-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L51-L81) | [Tabla de cuentas](datos.md#tabla-de-cuentas) |
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| `dale-portal-lib-encryption-utilities` | Descifrar `idtoken` y dar el comercio del token | Librería interna | `cipher.*`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Filtro de sesión](../api/index.md#filtro-de-sesión) |
| `dale-pasarela-commons` | Leer el token de la cuenta que llega en el body y firmar el token de la cuenta que se responde | Librería interna | `dale.hash`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Guardar cuenta](../api/cuenta-seleccionada/guardar-cuenta.md#lectura-del-token-de-la-cuenta), [Consultar cuenta](../api/cuenta-seleccionada/consultar-cuenta.md#token-de-la-cuenta) |
| `dale-pasarela-application-log` | Escribir en el log la entrada, el paso por los servicios y las llamadas a DynamoDB | Librería interna | No tiene | [Trazabilidad](../api/index.md#trazabilidad) |

Los clientes de AWS los crea `AwsConfiguration` la primera vez que una petición los necesita. Toman las credenciales de la cadena estándar del AWS SDK v1, porque el código no las fija. [AwsConfiguration.java · 44-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L44-L48), [AwsConfiguration.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L60-L61)

La tabla de cuentas está en [Datos](datos.md).
