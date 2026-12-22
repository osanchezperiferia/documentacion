---
title: Consultar versión vigente
summary: Devuelve el título, el resumen, la URL del PDF y el número de la versión vigente de un texto legal.
---
# Consultar versión vigente

Devuelve la versión vigente de un texto legal, como los términos y condiciones o el tratamiento de datos. Sirve para mostrar el texto y para saber qué número de versión se debe enviar al [guardar la aceptación](../confirmaciones/guardar-confirmacion.md). Solo lee: no guarda nada.

`GET /version/{id}`

## Entrada

No recibe body.

### Cabeceras

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Debe ser igual a uno de los valores, separados por coma, de la propiedad `validate-header.application`. Distingue mayúsculas de minúsculas | `<aplicación habilitada>` |
| `x-request-id` | Texto | No | Identificador de la petición. Solo se usa en el evento de analítica del error `4100` | `d290f1ee-6c54-4b01-90e6-d701748f0851` |
| `Ip-Address` | Texto | No | Dirección IP de quien llama. Solo se escribe en el log | `0.0.0.0` |

[TermsVersionHandler.java · 46-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsVersionHandler.java#L46-L49), [ArgumentValidator.java · 45-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L45-L51), [RequiredValueExceptionHandler.java · 40-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L40-L44), [TermsConditionsDataTreatmentManagementController.java · 68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L68)

La documentación OpenAPI pide la cabecera `RequestId`, pero el código no la lee: lee `x-request-id`. Ver [Inconsistencias](../../configuracion/inconsistencias.md).

### Parámetros

| Nombre | Dónde va | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `id` | Ruta | Texto | Sí | Identificador del texto legal. Debe ser igual al guardado en la tabla | `daleTC` |

[TermsConditionsDataTreatmentManagementController.java · 64-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L64-L66)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | El texto existe. `data.version` trae sus datos |
| 200 | `2000` | Falló la lectura en DynamoDB. `data.version` llega vacío, sin ningún campo |
| 200 | `4004` | No hay un texto con ese `id` |
| 200 | `4100` | Falta la cabecera `Application` o su valor no está permitido |
| 404 | — | La ruta llegó sin `id` |
| 500 | — | Llegó un `idtoken` que el [filtro de sesión](../index.md#filtro-de-sesión) no puede leer |

Cómo leer el resultado: `2000` no basta para saber que el texto existe. Hay que revisar que `data.version` traiga `id`, porque un fallo de DynamoDB también responde `2000`. [TermsVersionService.java · 38-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsVersionService.java#L38-L52), [TermsConditionsPersistenceImpl.java · 68-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L68-L70)

Cuando el texto existe, `data.version` trae estos campos. Los que no tengan valor en la tabla no aparecen.

| Campo | Tipo | Qué es |
|---|---|---|
| `id` | Texto | Identificador del texto legal |
| `body` | Texto | Resumen del texto |
| `url` | Texto | URL del PDF con el texto completo |
| `title` | Texto | Título |
| `versionNumber` | Número decimal | Número de la versión vigente. Es el que se envía como `version` al guardar la aceptación |

[Version.java · 25-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsversion/Version.java#L25-L48), [TermsConditionsPersistenceImpl.java · 56-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L56-L64)

### Ejemplos

**Salida · lo que responde** cuando el texto existe:

```json
{
  "stateCode": "2000",
  "data": {
    "version": {
      "id": "daleTC",
      "body": "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
      "url": "http://www.example.com/example.pdf",
      "title": "Terminos y condiciones DALE",
      "versionNumber": 1.2
    }
  }
}
```

**Salida · lo que responde** cuando falla DynamoDB:

```json
{
  "stateCode": "2000",
  "data": {
    "version": {}
  }
}
```

**Salida · lo que responde** cuando el texto no existe:

```json
{
  "stateCode": "4004"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la versión vigente de un texto legal
  autonumber
  participant C as Cliente
  participant S as Terms Conditions Data Treatment
  participant D as Tabla de versiones
  participant A as Cola de analítica
  C->>S: GET /version/{id} con la cabecera Application
  alt Application ausente o no permitida
    S-)A: Evento de error 4100, si llegó Application
    S-->>C: HTTP 200, stateCode 4100
  else Application permitida
    S->>D: Busca la fila con ese id
    alt La fila existe
      D-->>S: Datos del texto
      S-->>C: HTTP 200, stateCode 2000 con la versión
    else No hay fila
      D-->>S: Sin resultados
      S-->>C: HTTP 200, stateCode 4004
    else Falla DynamoDB
      D-->>S: Error de conexión o de permisos
      S-->>C: HTTP 200, stateCode 2000 con la versión vacía
    end
  end
```

**Paso a paso del diagrama**

1. El cliente pide un texto por su `id`. El controlador pasa el `id` y la petición al handler. [TermsConditionsDataTreatmentManagementController.java · 64-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L64-L70)
2. Si `Application` no está entre los valores permitidos, el manejador del error deja un evento en la cola de analítica. Si la cabecera no llegó, el evento no sale: ver [Mensaje a la cola de analítica](#mensaje-a-la-cola-de-analítica). [TermsVersionHandler.java · 46-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsVersionHandler.java#L46-L49), [RequiredValueExceptionHandler.java · 40-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L40-L44)
3. Responde `4100`, sin consultar la tabla. [RequiredValueExceptionHandler.java · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L47-L50)
4. Con la cabecera correcta, consulta la tabla por la clave `id`. [TermsVersionHandler.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsVersionHandler.java#L50), [TermsConditionsPersistenceImpl.java · 42-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L42-L52)
5. DynamoDB devuelve la fila, y el servicio la copia en `Version`. [TermsConditionsPersistenceImpl.java · 54-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L54-L64)
6. Responde `2000` con los datos. [TermsVersionService.java · 48-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsVersionService.java#L48-L52)
7. Si no hay fila, lanza una `VersionException`. [TermsConditionsPersistenceImpl.java · 65-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L65-L66)
8. El manejador de esa excepción responde `4004`. No deja evento de analítica. [VersionExceptionHandler.java · 35-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/VersionExceptionHandler.java#L35-L52)
9. Un error del cliente de DynamoDB se convierte en `IllegalArgumentException`. [TermsConditionsPersistenceImpl.java · 68-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L68-L70)
10. El servicio la atrapa, escribe solo el nombre de la clase en el log y responde `2000` con una versión vacía. [TermsVersionService.java · 44-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsVersionService.java#L44-L52)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar la versión vigente
  A["Llega la petición"] --> F{"¿Trae un idtoken que no se puede leer?"}
  F -->|Sí| E500["HTTP 500 del filtro de sesión"]
  F -->|No| I{"¿La ruta trae id?"}
  I -->|No| E404["HTTP 404 de Micronaut"]
  I -->|Sí| B{"¿Application está permitida?"}
  B -->|No| E4100["stateCode 4100"]
  B -->|Sí| C["Busca la fila por id"]
  C --> D{"¿Respondió DynamoDB?"}
  D -->|No| V["stateCode 2000, versión vacía"]
  D -->|Sí| G{"¿Hay una fila con ese id?"}
  G -->|No| E4004["stateCode 4004"]
  G -->|Sí| OK["stateCode 2000 con la versión"]
```

La consulta pide las filas en orden descendente y toma la primera. Como la clave de la tabla es solo `id`, hay como máximo una fila y ese orden no cambia nada. [TermsConditionsPersistenceImpl.java · 45-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L45-L55)

Ficha en el diccionario de datos: [Tabla de versiones](../../arquitectura/datos.md#tabla-de-versiones).

### Mensaje a la cola de analítica

La consulta solo deja un evento cuando responde `4100` y la cabecera `Application` llegó con un valor no permitido. Con `2000` o `4004` no deja nada.

- **Cola:** propiedad `aws.sqs.analytic-queue`. Si no está definida, la librería de analítica usa `dale-portal-sqs-analytics-kinesis-sender`; `application.yml` no la define. `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`
- **Para qué:** registrar que una petición se rechazó. El evento es el mismo de la aceptación, con el nombre `ACEPT_TERM`, aunque aquí solo se consultaba.
- **Cuerpo:** el de la [variante sin datos del usuario](../confirmaciones/guardar-confirmacion.md#evento-de-error-sin-datos-del-usuario), con `statusCode` `4100` y `error` `Application not match`. [TermsVersionHandler.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsVersionHandler.java#L32), [AnalyticsService.java · 110-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L110-L131)

Si falta `Application`, el código intenta pasarla a mayúsculas, falla y el evento se pierde. Como corre en otro hilo (`@Async`), la respuesta `4100` sale igual. [AnalyticsEventAcceptTermsAdapter.java · 79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L79), [AnalyticsService.java · 108-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L108-L109)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /version/{id}` y escribe en el log el body, si llega, y la cabecera `Ip-Address` | [TermsConditionsDataTreatmentManagementController.java · 32-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L32-L70) |
| Handler | Valida la cabecera `Application` y llama al servicio | [TermsVersionHandler.java · 43-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsVersionHandler.java#L43-L51) |
| Mapper | Convierte el `id` en `VersionRequest`, que exige que no esté vacío | [TermsVersionMapper.java · 19-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/mapper/TermsVersionMapper.java#L19-L22), [VersionRequest.java · 21-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsversion/VersionRequest.java#L21-L24) |
| Validador | Compara `Application` con la lista permitida | [ArgumentValidator.java · 45-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L45-L51) |
| Servicio de dominio | Pide la versión y arma la respuesta. Convierte un fallo de DynamoDB en una versión vacía | [TermsVersionService.java · 35-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsVersionService.java#L35-L53) |
| Puerto y adaptador | `TermsVersionPort` y `TermsVersionAdapter`: separan el servicio del acceso a la tabla | [TermsVersionPort.java · 13-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/port/spi/TermsVersionPort.java#L13-L16), [TermsVersionAdapter.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsVersionAdapter.java#L31-L35) |
| Acceso a DynamoDB | Consulta la tabla por `id` y copia la fila en `Version` | [TermsConditionsPersistenceImpl.java · 39-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L39-L75) |
| Tabla de versiones | De donde sale el texto. Ver [Datos](../../arquitectura/datos.md#tabla-de-versiones) | [VersionTermDynamoEntity.java · 24-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/VersionTermDynamoEntity.java#L24-L38) |
| Manejador de versión | Convierte `VersionException` en `4004` | [VersionExceptionHandler.java · 22-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/VersionExceptionHandler.java#L22-L53) |
| Manejador de dato obligatorio | Convierte `RequiredValueException` en `4100` y pide el evento de analítica | [RequiredValueExceptionHandler.java · 23-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L23-L52) |
| Cola de analítica | Donde queda el evento del error `4100`. Ver [Integraciones](../../arquitectura/integraciones.md#colas) | [AnalyticsEventAcceptTermsAdapter.java · 65-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L65-L89) |
