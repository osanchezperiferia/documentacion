---
title: Correr en local
summary: Qué hace falta para levantar QR Management en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar QR Management en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo, permisos para entrar a AWS y acceso a la caché Redis. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas, y al arrancar pide su configuración a AWS, así que sin permisos no arranca.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/gradle.properties#L9), [build.gradle · 177-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L177-L180) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, y usar las tablas de DynamoDB y las colas de SQS | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L4-L13), [DynamodbConfiguration.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L38-L40), [SqsConfiguration.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L29-L31) |
| Acceso a Redis | Leer los datos de usuario de la caché, en la dirección de `aws.redis.primary-endpoint` | [RedisParameter.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L25) |
| Librerías internas | Compilar: el código usa seis librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L22-L24), [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L38-L41), [build.gradle · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L59), [build.gradle · 84-93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L84-L93) |

## Librerías internas

`build.gradle` pide estas seis librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log la entrada y la salida de los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 2](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L2), [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L38-L41), [CommerceCreateHandler.java · 12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/CommerceCreateHandler.java#L12) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.0.0-1` | `AthTokenService`, que entrega el token y el certificado de ATH, y `JwtManger`, que lee los tokens JWT | [build.gradle · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L59), [AthTokenManager.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L16-L19), [PaymentAccountService.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/PaymentAccountService.java#L11-L12) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.15` | `UserDataService`, que lee de Redis los datos del usuario | [build.gradle · 84-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L84-L86), [UserCacheLibrary.java · 17-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserCacheLibrary.java#L17-L19) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28` | `AESDecryptionService` y `RSADecryptionService`, que descifran datos con AES y RSA | [build.gradle · 87-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L87-L89), [AESDecryptionLibrary.java · 13-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L13-L14), [RsaEncryption.java · 12-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/RsaEncryption.java#L12-L13) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5` | `AnalyticMessageService`, que envía los eventos de analítica del registro del QR | [build.gradle · 90-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L90-L92), [RegisterQRAnalyticsEventAdapter.java · 14-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/analytics/RegisterQRAnalyticsEventAdapter.java#L14-L18) |
| `com.avaldigitallabs.lib:dale-portal-lib-error-event-logs:1.0.13` | `ErrorEventLogService`, que registra los eventos de error. La clase principal la importa al arrancar | [build.gradle · 93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L93), [Application.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L30), [ErrorEventLogManager.java · 13-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L13-L14) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L22-L24)

1. **Conseguir los `.jar`** de las seis librerías.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: la de `inpath` y las cinco de `implementation`.
4. **Agregar las dependencias a los `.jar` locales**: un repositorio `flatDir` que apunta a `librerias/` y una línea `implementation name: '<archivo sin .jar>', ext: 'jar'` por cada `.jar`.

**Estructura · cambio en build.gradle**

```gradle
repositories {
    mavenCentral()
    flatDir {
        dirs 'librerias'
    }
}

dependencies {
    /*inpath("com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0"){
        exclude group: 'org.slf4j', module: 'slf4j-api'
        exclude group: 'org.slf4j', module: 'slf4j-simple'
    }*/
    // ...
    //implementation 'com.avaldigitallabs.lib:dale-pasarela-commons:1.0.0-1'
    // ...
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.15"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    //implementation 'com.avaldigitallabs.lib:dale-portal-lib-error-event-logs:1.0.13'
    // ...

    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.15', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.28', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.6.0-0.5', ext: 'jar'
    implementation name: 'dale-portal-lib-error-event-logs-1.0.12', ext: 'jar'
    implementation name: 'dale-pasarela-application-log-1.0.7-0', ext: 'jar'
}
```

Con este cambio, dos librerías quedan en otra versión que la de `build.gradle`: `dale-pasarela-commons` pasa de 1.0.0-1 a 1.1.0-6 y `dale-portal-lib-error-event-logs`, de 1.0.13 a 1.0.12. Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/.gitignore#L150)

> **Por validar.** Dónde se consiguen los `.jar` y quién los entrega, y si las versiones distintas de `dale-pasarela-commons` y `dale-portal-lib-error-event-logs` son las que corresponden. Las líneas comentadas de `build.gradle` apuntaban a un script externo del equipo. Lo sabría el equipo dueño de QR Management. [build.gradle · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L15-L16)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, y para usar las tablas de DynamoDB y las colas de SQS. Los clientes de DynamoDB y de SQS toman la región de `aws.params.defaultRegion`. [DynamodbConfiguration.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L38-L40), [SqsConfiguration.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L29-L31)
- **Acceso de red a Redis**, en la dirección de `aws.redis.primary-endpoint`. [RedisParameter.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L25)

> **Por validar.** De dónde toma la región el cliente de Parameter Store y cómo se llega a Redis desde fuera de AWS. El repositorio no lo configura. Lo sabría el equipo dueño de QR Management.

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `io.micronaut.application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo explica cómo construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 8-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L8-L13), [README.md · 26-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/README.md#L26-L36)

**Linux o macOS (bash)**

```bash
export MICRONAUT_ENVIRONMENTS=ec2
export DALE_ENVIRONMENT=<ambiente>
./gradlew run
```

**Windows (PowerShell)**

```powershell
$env:MICRONAUT_ENVIRONMENTS="ec2"
$env:DALE_ENVIRONMENT="<ambiente>"
.\gradlew.bat run
```

El servicio escucha en el puerto 8080, el de Micronaut, porque ningún archivo de `src/` lo cambia. Si el puerto está ocupado, se cambia con `MICRONAUT_SERVER_PORT`.

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management` y `application.yml` lo activa. [build.gradle · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L47), [application.yml · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L7-L9)

Las pruebas no necesitan nada de esto: su `bootstrap.yml` apaga Parameter Store. [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/test/resources/bootstrap.yml#L4-L13)

> **Importante.** Con `micronaut.jms.sqs.enabled` en `true`, el servicio en local escucha las colas reales del ambiente al que apunta y consume sus mensajes. [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L10-L12)

> **Por validar.** Si el servicio arranca con las colas apagadas (`MICRONAUT_JMS_SQS_ENABLED=false`). El código no lo asegura: los listeners y el `SqsConfiguration` del proyecto piden `micronaut.jms.sqs.enabled` sin valor, y en Micronaut 3.6.0 eso solo exige que la propiedad exista, así que con `false` siguen activos. En cambio, la fábrica de conexiones `sqsJmsConnectionFactory` de micronaut-jms-sqs exige `true` y no se crea, y micronaut-jms la pide al registrar cada listener. Los productores `GenerateQRMSCPort` y `NotificationProducerPort` no tienen condición. Se resolvería arrancando en local con esa variable en `false`. [QrEnrollListener.java · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L34-L36), [GiveBackQrListener.java · 27-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L27-L29), [SqsConfiguration.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L23), [GenerateQRMSCPort.java · 18-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L18-L19), [NotificationProducerPort.java · 18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L18)
