---
title: Correr en local
summary: Qué hace falta para levantar QR Management MSC en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar QR Management MSC en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas, y al arrancar pide su configuración a AWS, así que sin permisos no arranca. Redis no hace falta para arrancar: solo lo usa la generación por cola.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle.properties#L9), [build.gradle · 169-172](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L169-L172) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, usar la tabla de DynamoDB y las colas de SQS, y firmar URL de S3 | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L13), [DynamodbConfiguration.java · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L37-L39), [SqsConfiguration.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/queue/SqsConfiguration.java#L29-L31), [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L26-L29) |
| Acceso a Redis | Solo para la [Generación de QR](../procesos/generacion-qr.md), que lee el perfil del comercio; el servicio arranca sin él y los endpoints no lo usan | [CommerceProfileRedisDao.java · 40-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L40-L56) |
| Librerías internas | Compilar: el código usa cinco librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 21-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L21-L23), [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L37-L40), [build.gradle · 57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L57), [build.gradle · 79-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L79-L86) |

Ninguna pieza se conecta a Redis al arrancar: `CommerceProfileRedisDao` abre una conexión `Jedis` en cada consulta y la cierra al terminar, y no tiene `@Context`. El listener de la cola sí crea al arrancar las clases de la caché, porque micronaut-jms pide el listener al registrarlo. Crearlas solo lee `aws.redis.primary-endpoint` y `aws.redis.port`: esas dos propiedades tienen que existir aunque Redis no responda. [QrGenerationListener.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L43), [QrGenerationHandler.java · 70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L70), [CommerceProfileRedisDao.java · 23-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L23-L32), [RedisParameter.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L25)

## Librerías internas

`build.gradle` pide estas cinco librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log la entrada y la salida de los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L7), [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L37-L40), [GenerateQrCodeHandler.java · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L8) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.0.0-1` | `CscTokenService`, `Token` y `Util`. Solo los usa `AthTokenManager`, una clase que nada llama, pero sin la librería el proyecto no compila | [build.gradle · 57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L57), [AthTokenManager.java · 17-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/lib/token/AthTokenManager.java#L17-L20) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.19` | `AESDecryptionService`, que descifra el `idtoken` con AES, y `RSADecryptionService`, que usa una clase sin uso | [build.gradle · 79-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L79-L81), [AESDecryptionLibrary.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L14), [ReportRsaEncryptionService.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/ReportRsaEncryptionService.java#L13) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5` | `AnalyticMessageService`, que enviaría los eventos de analítica de la generación | [build.gradle · 82-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L82-L84), [GenerationQRAnalyticsEventAdapter.java · 14-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/analytics/GenerationQRAnalyticsEventAdapter.java#L14-L18) |
| `com.avaldigitallabs.lib:dale-portal-lib-error-event-logs:1.0.12` | `ErrorEventLogService`, que registra los eventos de error. La clase principal la importa al arrancar | [build.gradle · 86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L86), [Application.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L30), [ErrorEventLogManager.java · 13-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L13-L14) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 21-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L21-L23)

1. **Conseguir los `.jar`** de las cinco librerías: vienen en el archivo `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: la de `inpath` y las cuatro de `implementation`.
4. **Agregar las dependencias a los `.jar` locales**: un repositorio `flatDir` que apunta a `librerias/` y una línea `implementation name: '<archivo sin .jar>', ext: 'jar'` por cada `.jar`.

**Estructura · cambio en build.gradle**

```groovy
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
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.19"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    //implementation 'com.avaldigitallabs.lib:dale-portal-lib-error-event-logs:1.0.12'
    // ...

    implementation name: 'dale-pasarela-application-log-1.0.7-0', ext: 'jar'
    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.19', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.6.0-0.5', ext: 'jar'
    implementation name: 'dale-portal-lib-error-event-logs-1.0.12', ext: 'jar'
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está disponible, la más reciente de esa librería. Hoy difiere una: `dale-pasarela-commons`, que `build.gradle` pide en 1.0.0-1 y se usa en 1.1.0-6.

Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, usar la tabla de DynamoDB y las colas de SQS, y firmar URL de S3. Los clientes de DynamoDB y de SQS toman la región de `aws.params.defaultRegion`; el de S3 usa `us-east-2`. [DynamodbConfiguration.java · 33-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L33-L38), [SqsConfiguration.java · 26-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/queue/SqsConfiguration.java#L26-L31), [S3Configuration.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L28)
- **Región de AWS**: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). El cliente de Parameter Store es de AWS SDK v2 (`SsmAsyncClient`) y toma la región de la cadena que arma micronaut-aws-sdk-v2 3.7.0: primero la propiedad `aws.region` de Micronaut y después la cadena estándar del SDK. Esa cadena prueba `AWS_REGION` o la propiedad de sistema `aws.region`, el perfil de `~/.aws/config` y, en AWS, los metadatos de la máquina. Comprobado en `AWSParameterStoreConfigClient` (micronaut-aws-parameter-store 3.7.0), en `CredentialsAndRegionFactory` (micronaut-aws-sdk-v2 3.7.0) y en la [guía de micronaut-aws 3.7.0](https://micronaut-projects.github.io/micronaut-aws/3.7.0/guide/#awsRegionSelection).
- **Redis no hace falta para arrancar.** Sí tienen que existir `aws.redis.primary-endpoint` y `aws.redis.port`, que llegan de Parameter Store. Ver [Requisitos](#requisitos). [RedisParameter.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L25)

> **Por validar.** Cómo se llega a Redis desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `io.micronaut.application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo explica cómo construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 8-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L8-L13), [README.md · 26-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/README.md#L26-L36)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `dale-portal-backend-qr-management-msc.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.commerceportal.ms.Application` (`mainClass` de `build.gradle`) [build.gradle · 12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L12) |
| Directorio de trabajo | La raíz del repositorio |
| Variables de entorno | Las del bloque de abajo |

**Estructura · variables de entorno en IntelliJ**

```text
MICRONAUT_ENVIRONMENTS=ec2
```

Si hace falta, se agregan en el mismo campo `DALE_ENVIRONMENT=<ambiente>` y `AWS_REGION=<región>`, separadas por punto y coma, en los mismos casos que explica [Configuración mínima](#configuración-mínima).

Al ejecutar debe responder `GET /health`, igual que desde la terminal.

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

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management`. [build.gradle · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L46)

Las pruebas no necesitan nada de esto: su `bootstrap.yml` apaga Parameter Store. [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/test/resources/bootstrap.yml#L4-L13)

> **Importante.** Con `micronaut.jms.sqs.enabled` en `true`, el servicio en local escucha la cola de generación real del ambiente al que apunta y consume sus mensajes. Cada mensaje genera un QR real y lo deja en la cola de actualización del comercio. [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L10-L12), [QrGenerationListener.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45)

> **Advertencia.** La cola no se puede apagar con `MICRONAUT_JMS_SQS_ENABLED=false`: con ese valor el servicio no arranca. El listener pide `micronaut.jms.sqs.enabled` sin valor, y Micronaut 3.6.0 solo exige que la propiedad exista, así que sigue activo. La fábrica de conexiones `sqsJmsConnectionFactory` de micronaut-jms-sqs exige `true` y no se crea. micronaut-jms la pide al registrar el listener, durante el arranque, y el error lo detiene. Comprobado en el código de micronaut-inject 3.6.0 y de micronaut-jms 2.0.0-M1, la versión que hay en la caché de Gradle; no se probó arrancando. [QrGenerationListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L39), [SqsConfiguration.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/queue/SqsConfiguration.java#L23)
